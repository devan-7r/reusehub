"""Wikimedia Commons reference photo lookup for waste items when no upload image is present."""

import logging
import re

import httpx

logger = logging.getLogger("reusehub.image_search")

COMMONS_API_URL = "https://commons.wikimedia.org/w/api.php"
USER_AGENT = "ReUseHubAI/1.0 (https://localhost)"
ALLOWED_MIMES = {"image/jpeg", "image/png", "image/webp"}
_PREFIX_RE = re.compile(
    r"^(?:used|old|waste|empty|broken|discarded|scrap|clean|damaged)\s+",
    re.IGNORECASE,
)


def _clean_search_query(raw_query: str) -> str:
    cleaned = re.sub(r"\s+", " ", (raw_query or "").strip())
    stripped = _PREFIX_RE.sub("", cleaned).strip()
    return stripped or cleaned


async def _query_commons(search_expr: str, client: httpx.AsyncClient) -> str | None:
    params = {
        "action": "query",
        "generator": "search",
        "gsrnamespace": 6,
        "gsrsearch": f"{search_expr} filetype:bitmap",
        "gsrlimit": 5,
        "prop": "imageinfo",
        "iiprop": "url|mime",
        "iiurlwidth": 640,
        "format": "json",
    }
    resp = await client.get(COMMONS_API_URL, params=params, headers={"User-Agent": USER_AGENT})
    if resp.status_code != 200:
        return None
    pages = resp.json().get("query", {}).get("pages", {})
    if not isinstance(pages, dict):
        return None

    ordered = sorted(pages.values(), key=lambda p: p.get("index", 999))
    for page in ordered:
        info_list = page.get("imageinfo") or []
        if not info_list:
            continue
        info = info_list[0]
        if info.get("mime") not in ALLOWED_MIMES:
            continue
        url = info.get("thumburl") or info.get("url")
        if url:
            return str(url)
    return None


_RESULT_CACHE: dict[str, str | None] = {}


async def find_reference_image(query: str) -> str | None:
    """Return a clean HTTPS photo URL for a waste item name, or None if unavailable."""
    cleaned = _clean_search_query(query)
    if len(cleaned) < 2:
        return None

    cache_key = cleaned.lower()
    if cache_key in _RESULT_CACHE:
        return _RESULT_CACHE[cache_key]

    try:
        async with httpx.AsyncClient(timeout=8.0, follow_redirects=True) as client:
            # Prefer title matches for clean item photos (e.g. "cardboard box", "coconut shell")
            image_url = await _query_commons(f'intitle:"{cleaned}"', client)
            if not image_url:
                image_url = await _query_commons(cleaned, client)
    except Exception as exc:
        logger.warning("Reference image lookup failed (%s)", type(exc).__name__)
        image_url = None

    if len(_RESULT_CACHE) > 256:
        _RESULT_CACHE.clear()
    _RESULT_CACHE[cache_key] = image_url
    return image_url
