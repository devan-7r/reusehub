"""Pydantic request and response schemas for ReUseHub AI."""

from typing import Literal
from pydantic import BaseModel, Field, field_validator


DifficultyLevel = Literal["Easy", "Medium", "Hard"]
VisualCategory = Literal[
    "planter",
    "organizer",
    "lighting",
    "decor",
    "feeder",
    "storage",
    "craft",
    "recycling",
    "furniture",
    "garden",
]
StepVisualType = Literal["inspect", "safety", "prep", "cut", "assemble", "finish"]


class HealthResponse(BaseModel):
    status: str
    service: str
    gemini_configured: bool
    youtube_configured: bool
    supabase_configured: bool


class GeminiIdentifySchema(BaseModel):
    object_name: str
    category: str
    material: str
    initial_observations: str
    is_potentially_hazardous: bool
    hazard_reason: str


class IdentifyImageResponse(BaseModel):
    object_name: str
    category: str
    material: str
    initial_observations: str
    is_potentially_hazardous: bool = False
    hazard_reason: str | None = None


class AnalyzeTextRequest(BaseModel):
    product_name: str = Field(..., min_length=2, max_length=200)
    condition_description: str = Field(..., min_length=5, max_length=1500)

    @field_validator("product_name", "condition_description")
    @classmethod
    def strip_non_empty(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Field cannot be blank.")
        return cleaned


class ReuseIdea(BaseModel):
    id: str
    title: str
    description: str
    why_suitable: str = ""
    difficulty: DifficultyLevel
    estimated_cost: str
    time_required: str
    materials_required: list[str]
    steps_preview: list[str] = Field(default_factory=list)
    safety_notes: str
    visual_category: VisualCategory = "craft"


class RecommendedProduct(BaseModel):
    product_name: str
    description: str
    why_suitable: str
    materials_required: list[str]
    steps: list[str]
    difficulty: DifficultyLevel
    safety_precautions: str


class GeminiRecommendedProductSchema(BaseModel):
    product_name: str
    description: str
    why_suitable: str
    materials_required: list[str]
    steps: list[str]
    difficulty: DifficultyLevel
    estimated_cost: str
    time_required: str
    safety_precautions: str
    visual_category: VisualCategory


class GeminiWasteAnalysisSchema(BaseModel):
    waste_name: str
    material_category: str
    material_composition: str
    material_properties: list[str]
    condition: str
    reuse_potential: str
    safety_level: str
    needs_clarification: bool
    clarification_question: str
    is_hazardous: bool
    hazard_warning: str
    common_uses: list[str]
    environmental_impact: str
    safety_precautions: list[str]
    estimated_weight_kg: float
    recommended_products: list[GeminiRecommendedProductSchema]
    recycling_advice: str


class AnalysisResponse(BaseModel):
    input_mode: Literal["image", "text"]
    # Exact structured fields requested for accurate waste analysis
    waste_name: str = ""
    material_category: str = ""
    material_composition: str = ""
    material_properties: list[str] = Field(default_factory=list)
    condition: str = ""
    reuse_potential: str = ""
    safety_level: str = ""
    needs_clarification: bool = False
    clarification_question: str | None = None
    recommended_products: list[RecommendedProduct] = Field(default_factory=list)
    recycling_advice: str = ""
    # Existing UI compatibility fields
    object_name: str
    category: str
    material: str
    common_uses: str = "Everyday household or commercial utility item."
    reusability_status: str = "Reusable"
    environmental_impact: str = "Reusing this item extends material life and reduces disposal waste."
    condition_summary: str
    is_hazardous: bool
    hazard_warning: str | None = None
    safety_precautions: list[str]
    estimated_weight_kg: float = Field(default=0.35, ge=0.05, le=100.0)
    reuse_ideas: list[ReuseIdea] = Field(default_factory=list, max_length=5)


class ChatMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str = Field(..., min_length=1, max_length=3000)


class WasteChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=1500)
    object_name: str = Field(..., min_length=1, max_length=200)
    category: str = Field(..., min_length=1, max_length=120)
    material: str = Field(..., min_length=1, max_length=200)
    common_uses: str | None = None
    reusability_status: str | None = None
    environmental_impact: str | None = None
    condition_summary: str = Field(..., min_length=1, max_length=1500)
    is_hazardous: bool = False
    hazard_warning: str | None = None
    safety_precautions: list[str] = Field(default_factory=list)
    reuse_ideas_summary: list[str] = Field(default_factory=list)
    history: list[ChatMessage] = Field(default_factory=list)

    @field_validator("message")
    @classmethod
    def clean_message(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("Message cannot be empty.")
        return cleaned


class WasteChatResponse(BaseModel):
    reply: str
    is_hazardous_reminder: bool = False


class SelectedIdeaPayload(BaseModel):
    id: str | None = None
    title: str = Field(..., min_length=2, max_length=200)
    description: str = Field(..., min_length=4, max_length=1000)
    difficulty: DifficultyLevel = "Easy"
    estimated_cost: str = "Low (₹0–₹400)"
    time_required: str = "30–45 mins"
    materials_required: list[str] = Field(default_factory=list)
    visual_category: VisualCategory = "craft"


class TutorialRequest(BaseModel):
    object_name: str = Field(..., min_length=2, max_length=200)
    category: str = Field(..., min_length=2, max_length=120)
    material: str = Field(..., min_length=2, max_length=200)
    condition_summary: str = Field(..., min_length=3, max_length=1500)
    is_hazardous: bool = False
    selected_idea: SelectedIdeaPayload


class MaterialItem(BaseModel):
    name: str
    quantity: str
    estimated_price: str
    essential: bool = True


class TutorialStep(BaseModel):
    step_number: int = Field(..., ge=1)
    title: str
    instruction: str
    tools_needed: list[str] = Field(default_factory=list)
    precaution: str | None = None
    visual_caption: str
    visual_type: StepVisualType = "assemble"


class TutorialResponse(BaseModel):
    project_name: str
    overview: str
    difficulty: DifficultyLevel
    estimated_cost: str
    completion_time: str
    visual_category: VisualCategory = "craft"
    is_hazardous: bool
    safety_warning: str | None = None
    safety_precautions: list[str]
    materials: list[MaterialItem]
    steps: list[TutorialStep] = Field(..., min_length=3)
    improvement_tips: list[str]
    youtube_query: str


class YouTubeVideo(BaseModel):
    video_id: str
    title: str
    channel_name: str
    thumbnail_url: str
    duration: str | None = None
    published_at: str | None = None
    watch_url: str
    embed_url: str


class YouTubeSearchResponse(BaseModel):
    configured: bool
    query: str
    videos: list[YouTubeVideo]
    fallback_search_url: str
    message: str | None = None


class ReferenceImageResponse(BaseModel):
    query: str
    image_url: str | None = None


class TutorialUiLabels(BaseModel):
    back_to_suggestions: str
    dashboard: str
    source_item: str
    safety_warning_title: str
    safety_precautions_title: str
    diy_project_overview: str
    difficulty_label: str
    est_cost_label: str
    time_label: str
    mark_completed: str
    completed_recorded: str
    step_by_step_instructions: str
    step_label: str
    of_label: str
    tools_for_step: str
    precaution_label: str
    previous_step: str
    next_step: str
    finish_mark_complete: str
    project_completed: str
    pro_tips_title: str
    required_materials: str
    essential_label: str
    optional_label: str
    qty_label: str
    est_label: str
    video_guides: str
    related_youtube: str
    open_youtube_search: str
    play_tutorial: str


class TutorialTranslateRequest(BaseModel):
    target_language: str = Field(..., min_length=2, max_length=60)
    source_item_name: str = Field(default="", max_length=200)
    tutorial: TutorialResponse


class TranslatedMaterialItem(BaseModel):
    name: str
    quantity: str
    estimated_price: str
    essential: bool = True


class TranslatedStepItem(BaseModel):
    step_number: int = Field(..., ge=1)
    title: str
    instruction: str
    tools_needed: list[str] = Field(default_factory=list)
    precaution: str | None = None
    visual_caption: str
    visual_type: str = "assemble"


class TutorialTranslateResponse(BaseModel):
    target_language: str
    source_item_name: str
    project_name: str
    overview: str
    difficulty_label: str
    completion_time: str
    safety_warning: str | None = None
    safety_precautions: list[str]
    materials: list[TranslatedMaterialItem]
    steps: list[TranslatedStepItem]
    improvement_tips: list[str]
    ui_labels: TutorialUiLabels
