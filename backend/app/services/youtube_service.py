"""YouTube Data API v3 integration with honest fallback search links."""

import logging
import re
from urllib.parse import quote_plus
import httpx

from app.config import get_settings
from app.schemas import YouTubeSearchResponse, YouTubeVideo

logger = logging.getLogger("reusehub.youtube")

YOUTUBE_SEARCH_URL = "https://www.googleapis.com/youtube/v3/search"
YOUTUBE_VIDEOS_URL = "https://www.googleapis.com/youtube/v3/videos"


def _format_iso_duration(iso_duration: str | None) -> str | None:
    if not iso_duration:
        return None
    match = re.match(r"PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?", iso_duration)
    if not match:
        return None
    hours, minutes, seconds = (int(g or 0) for g in match.groups())
    if hours > 0:
        return f"{hours}:{minutes:02d}:{seconds:02d}"
    return f"{minutes}:{seconds:02d}"


async def search_diy_tutorials(query: str, max_results: int = 4) -> YouTubeSearchResponse:
    """Search YouTube for real DIY tutorial videos. Never returns fabricated video results."""
    cleaned_query = " ".join(query.strip().split())
    fallback_url = f"https://www.youtube.com/results?search_query={quote_plus(cleaned_query)}"
    settings = get_settings()

    if not settings.youtube_configured:
        return YouTubeSearchResponse(
            configured=False,
            query=cleaned_query,
            videos=[],
            fallback_search_url=fallback_url,
            message=(
                "YouTube Data API key is not configured in backend/.env. "
                "Use the direct YouTube search link below to browse real tutorials."
            ),
        )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            search_resp = await client.get(
                YOUTUBE_SEARCH_URL,
                params={
                    "part": "snippet",
                    "q": cleaned_query,
                    "type": "video",
                    "videoEmbeddable": "true",
                    "safeSearch": "strict",
                    "maxResults": max(1, min(max_results, 6)),
                    "key": settings.youtube_api_key,
                },
            )
            if search_resp.status_code != 200:
                logger.warning("YouTube search API returned HTTP %s", search_resp.status_code)
                return YouTubeSearchResponse(
                    configured=True,
                    query=cleaned_query,
                    videos=[],
                    fallback_search_url=fallback_url,
                    message="YouTube search is temporarily unavailable. Open YouTube directly using the link below.",
                )

            items = search_resp.json().get("items", [])
            video_ids = [
                item.get("id", {}).get("videoId")
                for item in items
                if item.get("id", {}).get("videoId")
            ]

            durations: dict[str, str | None] = {}
            if video_ids:
                details_resp = await client.get(
                    YOUTUBE_VIDEOS_URL,
                    params={
                        "part": "contentDetails",
                        "id": ",".join(video_ids),
                        "key": settings.youtube_api_key,
                    },
                )
                if details_resp.status_code == 200:
                    for v_item in details_resp.json().get("items", []):
                        vid = v_item.get("id")
                        raw_dur = v_item.get("contentDetails", {}).get("duration")
                        if vid:
                            durations[vid] = _format_iso_duration(raw_dur)

            videos: list[YouTubeVideo] = []
            for item in items:
                vid = item.get("id", {}).get("videoId")
                snippet = item.get("snippet", {})
                if not vid or not snippet:
                    continue
                thumbs = snippet.get("thumbnails", {})
                thumb_url = (
                    thumbs.get("high", {}).get("url")
                    or thumbs.get("medium", {}).get("url")
                    or thumbs.get("default", {}).get("url")
                    or f"https://i.ytimg.com/vi/{vid}/hqdefault.jpg"
                )
                videos.append(
                    YouTubeVideo(
                        video_id=vid,
                        title=snippet.get("title", "DIY Reuse Tutorial"),
                        channel_name=snippet.get("channelTitle", "YouTube Creator"),
                        thumbnail_url=thumb_url,
                        duration=durations.get(vid),
                        published_at=snippet.get("publishedAt"),
                        watch_url=f"https://www.youtube.com/watch?v={vid}",
                        embed_url=f"https://www.youtube.com/embed/{vid}",
                    )
                )

            return YouTubeSearchResponse(
                configured=True,
                query=cleaned_query,
                videos=videos,
                fallback_search_url=fallback_url,
                message=None if videos else "No embeddable videos found for this query. Try searching directly on YouTube.",
            )
    except Exception as exc:
        logger.warning("YouTube lookup failed (%s)", type(exc).__name__)
        return YouTubeSearchResponse(
            configured=True,
            query=cleaned_query,
            videos=[],
            fallback_search_url=fallback_url,
            message="Could not reach YouTube right now. Use the direct search link below.",
        )
