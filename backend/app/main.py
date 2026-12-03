"""ReUseHub AI FastAPI Application."""

import logging
from fastapi import FastAPI, File, Form, HTTPException, Query, UploadFile
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.schemas import (
    AnalysisResponse,
    AnalyzeTextRequest,
    HealthResponse,
    IdentifyImageResponse,
    ReferenceImageResponse,
    TutorialRequest,
    TutorialResponse,
    TutorialTranslateRequest,
    TutorialTranslateResponse,
    WasteChatRequest,
    WasteChatResponse,
    YouTubeSearchResponse,
)
from app.services.gemini_service import (
    GeminiServiceError,
    analyze_waste_image,
    analyze_waste_text,
    chat_about_waste,
    generate_diy_tutorial,
    identify_waste_image,
    translate_tutorial_content,
)
from app.services.image_search_service import find_reference_image
from app.services.youtube_service import search_diy_tutorials

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s",
)

ALLOWED_IMAGE_TYPES = {
    "image/jpeg": "image/jpeg",
    "image/jpg": "image/jpeg",
    "image/png": "image/png",
    "image/webp": "image/webp",
}
MAX_IMAGE_BYTES = 10 * 1024 * 1024  # 10 MB

settings = get_settings()

app = FastAPI(
    title="ReUseHub AI API",
    description="Backend API for ReUseHub AI — Don't Throw It. Transform It.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_origin_regex=r"^https://([a-zA-Z0-9-]+--)?[a-zA-Z0-9-]+\.netlify\.app$",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


async def _validate_uploaded_image(file: UploadFile) -> tuple[bytes, str]:
    content_type = (file.content_type or "").lower().strip()
    if content_type not in ALLOWED_IMAGE_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Unsupported file format. Please upload a JPG, JPEG, PNG, or WEBP image.",
        )
    image_bytes = await file.read()
    if not image_bytes:
        raise HTTPException(status_code=400, detail="Uploaded image file is empty.")
    if len(image_bytes) > MAX_IMAGE_BYTES:
        raise HTTPException(
            status_code=400,
            detail="Image size exceeds 10 MB limit. Please upload a smaller image.",
        )
    return image_bytes, ALLOWED_IMAGE_TYPES[content_type]


@app.get("/api/health", response_model=HealthResponse)
def health_check() -> HealthResponse:
    current = get_settings()
    return HealthResponse(
        status="ok",
        service="ReUseHub AI",
        gemini_configured=current.gemini_configured,
        youtube_configured=current.youtube_configured,
        supabase_configured=current.supabase_configured,
    )


@app.post("/api/waste/identify", response_model=IdentifyImageResponse)
async def identify_waste(image: UploadFile = File(...)) -> IdentifyImageResponse:
    image_bytes, mime_type = await _validate_uploaded_image(image)
    try:
        return identify_waste_image(image_bytes, mime_type)
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/waste/analyze-image", response_model=AnalysisResponse)
async def analyze_image_endpoint(
    image: UploadFile = File(...),
    condition_description: str = Form(...),
    identified_object: str | None = Form(default=None),
    identified_category: str | None = Form(default=None),
    identified_material: str | None = Form(default=None),
) -> AnalysisResponse:
    cleaned_condition = condition_description.strip()
    if len(cleaned_condition) < 5:
        raise HTTPException(
            status_code=400,
            detail="Please describe the item's condition in at least 5 characters before analyzing.",
        )

    image_bytes, mime_type = await _validate_uploaded_image(image)
    try:
        return analyze_waste_image(
            image_bytes=image_bytes,
            mime_type=mime_type,
            condition_description=cleaned_condition,
            identified_object=identified_object,
            identified_category=identified_category,
            identified_material=identified_material,
        )
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/waste/analyze-text", response_model=AnalysisResponse)
def analyze_text_endpoint(payload: AnalyzeTextRequest) -> AnalysisResponse:
    try:
        return analyze_waste_text(
            product_name=payload.product_name,
            condition_description=payload.condition_description,
        )
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/tutorial/generate", response_model=TutorialResponse)
def generate_tutorial_endpoint(payload: TutorialRequest) -> TutorialResponse:
    try:
        return generate_diy_tutorial(payload)
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/tutorial/translate", response_model=TutorialTranslateResponse)
def translate_tutorial_endpoint(
    payload: TutorialTranslateRequest,
) -> TutorialTranslateResponse:
    try:
        return translate_tutorial_content(payload)
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.post("/api/waste/chat", response_model=WasteChatResponse)
def waste_chat_endpoint(payload: WasteChatRequest) -> WasteChatResponse:
    try:
        return chat_about_waste(payload)
    except GeminiServiceError as exc:
        raise HTTPException(status_code=exc.status_code, detail=exc.message) from exc


@app.get("/api/youtube/search", response_model=YouTubeSearchResponse)
async def youtube_search_endpoint(
    q: str = Query(..., min_length=2, max_length=200),
    max_results: int = Query(default=4, ge=1, le=6),
) -> YouTubeSearchResponse:
    return await search_diy_tutorials(query=q, max_results=max_results)


@app.get("/api/waste/reference-image", response_model=ReferenceImageResponse)
async def reference_image_endpoint(
    q: str = Query(..., min_length=2, max_length=200),
) -> ReferenceImageResponse:
    image_url = await find_reference_image(q)
    return ReferenceImageResponse(query=q.strip(), image_url=image_url)
