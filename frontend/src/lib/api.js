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

function extractJsonObject(rawText) {
  const text = String(rawText || '').trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const candidate = fence ? fence[1].trim() : text;
  const start = candidate.indexOf('{');
  const end = candidate.lastIndexOf('}');
  if (start === -1 || end === -1 || end <= start) {
    throw new Error('Could not parse translated JSON response.');
  }
  return JSON.parse(candidate.slice(start, end + 1));
}

async function translateViaChatFallback(payload) {
  const { target_language, source_item_name, tutorial, item_context } = payload;
  const compactData = {
    source_item_name,
    project_name: tutorial.project_name,
    overview: tutorial.overview,
    difficulty_label: tutorial.difficulty,
    completion_time: tutorial.completion_time,
    safety_warning: tutorial.safety_warning,
    safety_precautions: tutorial.safety_precautions || [],
    materials: (tutorial.materials || []).map((m) => ({
      name: m.name,
      quantity: m.quantity,
      estimated_price: m.estimated_price,
      essential: m.essential,
    })),
    steps: (tutorial.steps || []).map((s) => ({
      step_number: s.step_number,
      title: s.title,
      instruction: s.instruction,
      tools_needed: s.tools_needed || [],
      precaution: s.precaution || null,
      visual_caption: s.visual_caption || '',
      visual_type: s.visual_type || 'assemble',
    })),
    improvement_tips: tutorial.improvement_tips || [],
  };

  const uiLabelsObj = {
    back_to_suggestions: 'Back to 5 Suggestions',
    dashboard: 'Dashboard',
    source_item: 'Source Item',
    safety_warning_title: 'Safety Warning — Hazardous Material Detected',
    safety_precautions_title: 'Safety Precautions Before You Begin',
    diy_project_overview: 'DIY Project Overview',
    difficulty_label: 'Difficulty',
    est_cost_label: 'Est. Cost',
    time_label: 'Time',
    mark_completed: 'Mark Project as Completed',
    completed_recorded: 'Completed & Recorded in Impact',
    step_by_step_instructions: 'Step-by-Step Instructions',
    step_label: 'Step',
    of_label: 'of',
    tools_for_step: 'Tools / Materials for This Step',
    precaution_label: 'Precaution',
    previous_step: 'Previous Step',
    next_step: 'Next Step',
    finish_mark_complete: 'Finish & Mark Complete',
    project_completed: 'Project Completed',
    pro_tips_title: 'Pro Tips to Upgrade Your Finished Project',
    required_materials: 'Required Materials',
    essential_label: 'Essential',
    optional_label: 'Optional',
    qty_label: 'Qty',
    est_label: 'Est.',
    video_guides: 'Video Guides',
    related_youtube: 'Related YouTube DIY Tutorials',
    open_youtube_search: 'Open YouTube Search',
    play_tutorial: 'Play Tutorial',
  };

  const chunkedHistory = [];
  const jsonStr = JSON.stringify(compactData);
  for (let i = 0; i < jsonStr.length; i += 2400) {
    chunkedHistory.push({ role: 'user', content: jsonStr.slice(i, i + 2400) });
  }
  chunkedHistory.push({
    role: 'user',
    content: `UI_LABELS_JSON: ${JSON.stringify(uiLabelsObj)}`,
  });

  const chatRes = await chatAboutWaste({
    message: `Translate ALL values of the tutorial JSON and UI_LABELS_JSON from the previous messages into ${target_language} (native script). Keep exact keys, step_number, essential booleans, visual_type, and ₹ prices. Return ONLY one valid JSON object containing all tutorial fields plus "ui_labels" and "target_language": "${target_language}". No markdown prose.`,
    object_name: source_item_name || tutorial.project_name || 'Item',
    category: item_context?.category || 'Household',
    material: item_context?.material || 'Mixed',
    condition_summary: item_context?.condition_summary || 'Clean condition',
    is_hazardous: Boolean(tutorial.is_hazardous),
    safety_precautions: tutorial.safety_precautions || [],
    reuse_ideas_summary: [tutorial.project_name],
    history: chunkedHistory,
  });

  const parsed = extractJsonObject(chatRes.reply);
  return {
    target_language,
    ...compactData,
    ...parsed,
    ui_labels: { ...uiLabelsObj, ...(parsed.ui_labels || {}) },
  };
}

export async function translateTutorial(payload) {
  const res = await safeFetch(
    apiUrl('/api/tutorial/translate'),
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        target_language: payload.target_language,
        source_item_name: payload.source_item_name,
        tutorial: payload.tutorial,
      }),
    },
    45000
  );
  if (res.status === 404) {
    return translateViaChatFallback(payload);
  }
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
