const API_BASE = (
  import.meta.env.VITE_API_BASE_URL || 'https://reusehub-1.onrender.com'
).replace(/\/$/, '');

function apiUrl(path) {
  return API_BASE ? `${API_BASE}${path}` : path;
}

async function parseErrorMessage(response, fallbackMessage) {
  try {
    const data = await response.json();
    if (typeof data?.detail === 'string' && data.detail.trim()) {
      return data.detail;
    }
    if (Array.isArray(data?.detail) && data.detail[0]?.msg) {
      return data.detail[0].msg;
    }
    if (typeof data?.message === 'string' && data.message.trim()) {
      return data.message;
    }
  } catch {
    // Non-JSON error body
  }
  return fallbackMessage;
}

async function safeFetch(url, options = {}, timeoutMs = 45000) {
  const controller = new AbortController();
  const externalSignal = options.signal;
  let timedOut = false;

  const onExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener('abort', onExternalAbort, { once: true });
    }
  }

  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, timeoutMs);

  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } catch (err) {
    if (err?.name === 'AbortError') {
      if (timedOut) {
        throw new Error('Request timed out reaching ReUseHub AI. Please try again.');
      }
      throw err;
    }
    throw new Error(
      'Network error: Unable to reach the ReUseHub AI backend server. Please verify the backend is running and try again.'
    );
  } finally {
    clearTimeout(timer);
    if (externalSignal) {
      externalSignal.removeEventListener('abort', onExternalAbort);
    }
  }
}

export async function getHealthStatus() {
  const healthUrl = apiUrl('/api/health');
  try {
    const res = await safeFetch(healthUrl, {}, 55000);
    if (!res.ok) {
      throw new Error('Unable to reach backend health endpoint.');
    }
    return res.json();
  } catch (firstErr) {
    await new Promise((resolve) => setTimeout(resolve, 1500));
    const retryRes = await safeFetch(healthUrl, {}, 45000);
    if (!retryRes.ok) {
      throw firstErr;
    }
    return retryRes.json();
  }
}

export async function identifyWasteImage(file, signal) {
  const formData = new FormData();
  formData.append('image', file);

  const res = await safeFetch(
    apiUrl('/api/waste/identify'),
    {
      method: 'POST',
      body: formData,
      signal,
    },
    45000
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Could not identify the uploaded image.')
    );
  }
  return res.json();
}

export async function analyzeWasteImage({
  file,
  conditionDescription,
  identifiedObject,
  identifiedCategory,
  identifiedMaterial,
}) {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('condition_description', conditionDescription);
  if (identifiedObject) formData.append('identified_object', identifiedObject);
  if (identifiedCategory) formData.append('identified_category', identifiedCategory);
  if (identifiedMaterial) formData.append('identified_material', identifiedMaterial);

  const res = await safeFetch(
    apiUrl('/api/waste/analyze-image'),
    {
      method: 'POST',
      body: formData,
    },
    60000
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Failed to analyze waste image with Gemini AI.')
    );
  }
  return res.json();
}

export async function analyzeWasteText({ productName, conditionDescription }) {
  const res = await safeFetch(
    apiUrl('/api/waste/analyze-text'),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        product_name: productName,
        condition_description: conditionDescription,
      }),
    },
    60000
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Failed to analyze waste description with Gemini AI.')
    );
  }
  return res.json();
}

export async function generateTutorial(payload) {
  const res = await safeFetch(apiUrl('/api/tutorial/generate'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Failed to generate DIY tutorial.')
    );
  }
  return res.json();
}

export async function translateTutorial(payload) {
  const res = await safeFetch(
    apiUrl('/api/tutorial/translate'),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    },
    45000
  );
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Failed to translate tutorial.')
    );
  }
  return res.json();
}

export async function searchYouTubeTutorials(query, maxResults = 4) {
  const params = new URLSearchParams({
    q: query,
    max_results: String(maxResults),
  });
  const res = await safeFetch(apiUrl(`/api/youtube/search?${params.toString()}`));
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Failed to load YouTube tutorials.')
    );
  }
  return res.json();
}

export async function fetchReferenceImage(query) {
  const params = new URLSearchParams({ q: query });
  const res = await safeFetch(
    apiUrl(`/api/waste/reference-image?${params.toString()}`),
    {},
    12000
  );
  if (!res.ok) {
    return null;
  }
  const data = await res.json();
  return data?.image_url || null;
}

export async function chatAboutWaste(payload) {
  const res = await safeFetch(apiUrl('/api/waste/chat'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(
      await parseErrorMessage(res, 'Failed to get a response from ReUseHub AI chat.')
    );
  }
  return res.json();
}
