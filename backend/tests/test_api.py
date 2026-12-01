"""Automated backend verification tests for ReUseHub AI."""

import io
from fastapi.testclient import TestClient

from app.main import app
from app.services.safety import assess_hazard

client = TestClient(app)


def test_health_endpoint_does_not_leak_secrets() -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["service"] == "ReUseHub AI"
    assert isinstance(payload["gemini_configured"], bool)
    assert isinstance(payload["youtube_configured"], bool)
    assert isinstance(payload["supabase_configured"], bool)
    assert "gemini_api_key" not in payload
    assert "youtube_api_key" not in payload


def test_safety_guardrails_flag_hazardous_items() -> None:
    battery = assess_hazard("Swollen Lithium-Ion Laptop Battery", "Battery", "Li-Ion", "bulging casing")
    assert battery.is_hazardous is True
    assert "battery" in (battery.category or "")
    assert any("Do NOT cut, puncture" in p for p in battery.precautions)

    bottle = assess_hazard("Clear Plastic Water Bottle", "Packaging", "PET Plastic", "clean, slight dent")
    assert bottle.is_hazardous is False


def test_analyze_text_validation_rejects_empty_fields() -> None:
    resp = client.post(
        "/api/waste/analyze-text",
        json={"product_name": " ", "condition_description": " "},
    )
    assert resp.status_code == 422


def test_analyze_image_rejects_unsupported_file_type() -> None:
    fake_pdf = io.BytesIO(b"%PDF-1.4 sample")
    resp = client.post(
        "/api/waste/analyze-image",
        files={"image": ("test.pdf", fake_pdf, "application/pdf")},
        data={"condition_description": "Clean and intact"},
    )
    assert resp.status_code == 400
    assert "Unsupported file format" in resp.json()["detail"]


def test_analyze_image_rejects_short_condition() -> None:
    fake_png = io.BytesIO(b"\x89PNG\r\n\x1a\n" + b"0" * 32)
    resp = client.post(
        "/api/waste/analyze-image",
        files={"image": ("bottle.png", fake_png, "image/png")},
        data={"condition_description": "ok"},
    )
    assert resp.status_code == 400
    assert "condition" in resp.json()["detail"].lower()


def test_youtube_search_fallback_without_fake_videos() -> None:
    resp = client.get("/api/youtube/search", params={"q": "DIY plastic bottle planter"})
    assert resp.status_code == 200
    data = resp.json()
    assert "fallback_search_url" in data
    assert "youtube.com/results" in data["fallback_search_url"]
    if not data["configured"]:
        assert data["videos"] == []


def test_chat_rejects_blank_message() -> None:
    resp = client.post(
        "/api/waste/chat",
        json={
            "message": "   ",
            "object_name": "Plastic Bottle",
            "category": "Packaging",
            "material": "PET Plastic",
            "condition_summary": "Clean, intact",
        },
    )
    assert resp.status_code == 422

