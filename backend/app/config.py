"""Configuration loader for ReUseHub AI backend.

Reads environment variables from backend/.env (or workspace .env) without ever
exposing secret values in logs or API responses.
"""

from functools import lru_cache
from pathlib import Path
import os
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BACKEND_DIR.parent

# Load backend/.env first, then fallback to root .env without overriding
load_dotenv(BACKEND_DIR / ".env", override=False)
load_dotenv(ROOT_DIR / ".env", override=False)


def _is_real_secret(value: str | None) -> bool:
    if not value:
        return False
    cleaned = value.strip()
    if not cleaned:
        return False
    lower = cleaned.lower()
    placeholder_tokens = ("your_", "placeholder", "example", "changeme", "<")
    return not any(token in lower for token in placeholder_tokens)


class Settings:
    """Application settings loaded from environment variables."""

    def __init__(self) -> None:
        self.gemini_api_key: str = os.getenv("GEMINI_API_KEY", "").strip()
        self.gemini_model: str = os.getenv("GEMINI_MODEL", "gemini-3-flash-preview").strip() or "gemini-3-flash-preview"
        self.youtube_api_key: str = os.getenv("YOUTUBE_API_KEY", "").strip()
        self.supabase_url: str = os.getenv("SUPABASE_URL", "").strip()
        self.supabase_anon_key: str = os.getenv("SUPABASE_ANON_KEY", "").strip()
        self.frontend_origin: str = os.getenv("FRONTEND_ORIGIN", "http://localhost:5173").strip()

    @property
    def gemini_configured(self) -> bool:
        return _is_real_secret(self.gemini_api_key)

    @property
    def youtube_configured(self) -> bool:
        return _is_real_secret(self.youtube_api_key)

    @property
    def supabase_configured(self) -> bool:
        return _is_real_secret(self.supabase_url) and _is_real_secret(self.supabase_anon_key)

    @property
    def allowed_origins(self) -> list[str]:
        origins = [
            "https://reusehub7.netlify.app",
            "http://localhost:5173",
            "http://127.0.0.1:5173",
            "http://localhost:5174",
            "http://127.0.0.1:5174",
            "http://localhost:4173",
            "http://127.0.0.1:4173",
        ]
        if self.frontend_origin:
            for item in self.frontend_origin.split(","):
                normalized = item.strip().rstrip("/")
                if normalized and normalized not in origins:
                    origins.append(normalized)
        return origins


@lru_cache
def get_settings() -> Settings:
    return Settings()
