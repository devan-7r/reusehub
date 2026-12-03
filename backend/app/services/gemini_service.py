"""Google Gemini AI integration using the official google-genai SDK."""

import io
import json
import logging
import re
import time
from typing import Any

from PIL import Image
from google import genai
from google.genai import types

from app.config import get_settings
from app.schemas import (
    AnalysisResponse,
    GeminiIdentifySchema,
    GeminiWasteAnalysisSchema,
    IdentifyImageResponse,
    RecommendedProduct,
    ReuseIdea,
    TutorialRequest,
    TutorialResponse,
    TutorialTranslateRequest,
    TutorialTranslateResponse,
    WasteChatRequest,
    WasteChatResponse,
)
from app.services.safety import assess_hazard

logger = logging.getLogger("reusehub.gemini")

ALLOWED_DIFFICULTIES = {"Easy", "Medium", "Hard"}
ALLOWED_VISUAL_CATEGORIES = {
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
}
ALLOWED_STEP_TYPES = {"inspect", "safety", "prep", "cut", "assemble", "finish"}

SAFETY_SYSTEM_INSTRUCTION = (
    "You are ReUseHub AI, a materials science, circular-economy, and upcycling safety specialist. "
    "Always inspect and identify the exact waste material, composition, physical properties, and real condition "
    "before recommending any project. Never assume two different materials have the same properties, never invent "
    "material properties, and never recommend generic or unrelated products just to fill results. "
    "Never claim a damaged object is safe solely from a photo. "
    "Distinguish carefully between genuinely hazardous non-reusable waste and intact reusable electronics: "
    "(1) Set is_hazardous=true and recommended_products=[] ONLY for loose/swollen/damaged/unknown-condition batteries "
    "(especially lithium-ion batteries), CRT displays, microwave/high-voltage PSUs/capacitors, visibly damaged/burnt/frayed-wire/leaking "
    "electronics, toxic chemicals/pressurized cans, and sharp medical/shattered glass—never suggest DIY power banks, battery reuse, "
    "opening, puncturing, heating, soldering, or dismantling those items. "
    "(2) For intact, working, or good-condition everyday electronics (such as an intact smartphone, LCD/LED monitor, laptop, tablet, "
    "router, keyboard, mouse, or speaker), reuse IS safe and encouraged: set is_hazardous=false, set safety_level='Caution Required', "
    "include electrical precautions (do not open sealed casings or batteries), and recommend 3 to 5 practical reuse ideas (such as "
    "a second display, digital photo/calendar dashboard, home security camera, dedicated media/music controller, or Linux workstation)."
)


class GeminiServiceError(Exception):
    """Safe user-facing exception for Gemini configuration or API failures."""

    def __init__(self, message: str, status_code: int = 502) -> None:
        super().__init__(message)
        self.message = message
        self.status_code = status_code


def _get_client(timeout_ms: int = 45000) -> tuple[genai.Client, str]:
    settings = get_settings()
    if not settings.gemini_configured:
        raise GeminiServiceError(
            "Gemini AI is not configured. Please add a valid GEMINI_API_KEY to backend/.env and restart the backend.",
            status_code=503,
        )
    client = genai.Client(
        api_key=settings.gemini_api_key,
        http_options=types.HttpOptions(timeout=timeout_ms),
    )
    return client, settings.gemini_model


def _prepare_vision_image(image_bytes: bytes, mime_type: str) -> tuple[bytes, str]:
    """Resize oversized uploaded images cleanly to speed up Gemini Vision analysis."""
    try:
        with Image.open(io.BytesIO(image_bytes)) as img:
            max_dim = 1024
            if max(img.size) <= max_dim and len(image_bytes) <= 450_000:
                return image_bytes, mime_type
            rgb = img.convert("RGB")
            rgb.thumbnail((max_dim, max_dim))
            out = io.BytesIO()
            rgb.save(out, format="JPEG", quality=85, optimize=True)
            return out.getvalue(), "image/jpeg"
    except Exception:
        return image_bytes, mime_type


def _map_gemini_exception(exc: Exception, action_label: str) -> GeminiServiceError:
    err_str = str(exc).lower()
    logger.error("Gemini API request failed (%s)", type(exc).__name__)
    if (
        "api_key" in err_str
        or "api key" in err_str
        or "invalid argument" in err_str
        or "permission" in err_str
        or "unauthorized" in err_str
        or "403" in err_str
    ):
        return GeminiServiceError(
            "Gemini API key appears invalid or unauthorized. Please verify GEMINI_API_KEY in backend/.env.",
            status_code=503,
        )
    if "quota" in err_str or "429" in err_str or "rate" in err_str or "resource_exhausted" in err_str:
        return GeminiServiceError(
            "Gemini API quota or rate limit reached. Please wait a moment and try again.",
            status_code=429,
        )
    if "connect" in err_str or "timeout" in err_str or "network" in err_str or "dns" in err_str:
        return GeminiServiceError(
            "Network issue reaching Gemini AI. Please check your internet connection and retry.",
            status_code=504,
        )
    return GeminiServiceError(
        f"Unable to complete AI {action_label} right now. Please try again."
    )


def _extract_json(raw_text: str) -> dict[str, Any]:
    text = (raw_text or "").strip()
    if not text:
        raise GeminiServiceError("Gemini returned an empty response. Please try again.")

    fence_match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if fence_match:
        text = fence_match.group(1).strip()

    try:
        parsed = json.loads(text)
    except json.JSONDecodeError as exc:
        logger.warning("Failed to parse Gemini JSON output: %s", exc)
        raise GeminiServiceError(
            "AI response could not be structured cleanly. Please retry the analysis."
        ) from exc

    if not isinstance(parsed, dict):
        raise GeminiServiceError("Unexpected AI response format. Please retry.")
    return parsed


def _normalize_difficulty(value: Any) -> str:
    if isinstance(value, str):
        cleaned = value.strip().capitalize()
        if cleaned in ALLOWED_DIFFICULTIES:
            return cleaned
    return "Easy"


def _normalize_visual_category(value: Any) -> str:
    if isinstance(value, str):
        cleaned = value.strip().lower()
        if cleaned in ALLOWED_VISUAL_CATEGORIES:
            return cleaned
    return "craft"


def _normalize_step_type(value: Any) -> str:
    if isinstance(value, str):
        cleaned = value.strip().lower()
        if cleaned in ALLOWED_STEP_TYPES:
            return cleaned
    return "assemble"


def _normalize_rupee_cost(value: Any, default: str = "₹0–₹250") -> str:
    """Ensure estimated costs are formatted in Indian Rupees (₹), converting any $ amounts."""
    text = str(value or "").strip()
    if not text:
        return default
    if "₹" in text:
        return text
    if re.search(r"\b(?:rs\.?|inr)\b", text, flags=re.IGNORECASE):
        cleaned = re.sub(r"\b(?:rs\.?|inr)\s*", "₹", text, flags=re.IGNORECASE)
        return cleaned.strip()
    if "$" in text:
        def _usd_to_inr(match: re.Match[str]) -> str:
            amount = float(match.group(1))
            if amount == 0:
                return "₹0"
            inr = max(20, int(round((amount * 85) / 10.0) * 10))
            return f"₹{inr}"

        converted = re.sub(r"\$\s*(\d+(?:\.\d+)?)", _usd_to_inr, text)
        return converted
    if re.fullmatch(r"\d+(?:\s*[-–—]\s*\d+)?", text):
        parts = re.split(r"\s*[-–—]\s*", text)
        return "–".join(f"₹{p}" for p in parts)
    return text


FALLBACK_FLASH_MODELS = (
    "gemini-3.5-flash-lite",
    "gemini-flash-lite-latest",
    "gemini-3.5-flash",
    "gemini-flash-latest",
)


def _is_retryable_model_error(exc: Exception) -> bool:
    err_str = str(exc).lower()
    exc_name = type(exc).__name__.lower()
    return (
        "429" in err_str
        or "quota" in err_str
        or "resource_exhausted" in err_str
        or "503" in err_str
        or "unavailable" in err_str
        or "high demand" in err_str
        or "timeout" in err_str
        or "timeout" in exc_name
    )


def _generate_with_failover(
    contents: list[Any],
    config: types.GenerateContentConfig,
    action_label: str,
    timeout_ms: int = 25000,
) -> str:
    client, primary_model = _get_client(timeout_ms=timeout_ms)
    candidates = list(dict.fromkeys([primary_model, *FALLBACK_FLASH_MODELS]))
    last_exc: Exception | None = None

    for idx, model_name in enumerate(candidates):
        try:
            response = client.models.generate_content(
                model=model_name,
                contents=contents,
                config=config,
            )
            return response.text or ""
        except GeminiServiceError:
            raise
        except Exception as exc:
            last_exc = exc
            if _is_retryable_model_error(exc) and idx < len(candidates) - 1:
                logger.warning(
                    "Gemini model %s unavailable/timed out (%s), failing over to %s",
                    model_name,
                    type(exc).__name__,
                    candidates[idx + 1],
                )
                continue
            raise _map_gemini_exception(exc, action_label) from exc

    raise _map_gemini_exception(last_exc or RuntimeError("Gemini failed"), action_label)


def _call_gemini_json(
    contents: list[Any],
    schema_hint: str,
    response_schema: type[Any] | None = None,
    temperature: float = 0.25,
    timeout_ms: int = 25000,
) -> dict[str, Any]:
    config_kwargs: dict[str, Any] = {
        "response_mime_type": "application/json",
        "temperature": temperature,
        "system_instruction": (
            f"{SAFETY_SYSTEM_INSTRUCTION} Always respond with valid JSON matching the requested schema only."
        ),
    }
    if response_schema is not None:
        config_kwargs["response_schema"] = response_schema

    raw_text = _generate_with_failover(
        contents=contents,
        config=types.GenerateContentConfig(**config_kwargs),
        action_label=schema_hint,
        timeout_ms=timeout_ms,
    )
    return _extract_json(raw_text)


def identify_waste_image(image_bytes: bytes, mime_type: str) -> IdentifyImageResponse:
    """Identify an uploaded waste object prior to collecting user condition details."""
    prompt = """
Inspect this uploaded image of a discarded or used object and return ONLY a JSON object with:
{
  "object_name": "concise name of the item (e.g., Clear PET Plastic Water Bottle)",
  "category": "broad category (e.g., Plastic Packaging, Glassware, Textiles, Electronics, Wood, Metal)",
  "material": "best identifiable material(s) (e.g., PET Plastic, Borosilicate Glass, Painted Pine Wood)",
  "initial_observations": "1-2 neutral sentences describing visible features without assuming it is safe or functional",
  "is_potentially_hazardous": boolean (true ONLY if loose/damaged/swollen battery, CRT/microwave/high-voltage electronics, visibly damaged/burnt/frayed wiring, chemicals, pressurized container, or sharp hazard; false for intact everyday electronics like phones, laptops, monitors, routers, keyboards),
  "hazard_reason": string or null
}
"""
    opt_bytes, opt_mime = _prepare_vision_image(image_bytes, mime_type)
    image_part = types.Part.from_bytes(data=opt_bytes, mime_type=opt_mime)
    data = _call_gemini_json(
        [image_part, prompt],
        "object identification",
        response_schema=GeminiIdentifySchema,
        temperature=0.2,
        timeout_ms=15000,
    )

    obj_name = str(data.get("object_name") or "Unidentified Item").strip()
    category = str(data.get("category") or "Household Item").strip()
    material = str(data.get("material") or "Mixed / Unknown Material").strip()
    observations = str(
        data.get("initial_observations")
        or "Visible object inspected. Please describe its physical condition before generating reuse plans."
    ).strip()

    rule_hazard = assess_hazard(obj_name, category)
    is_hazardous = bool(data.get("is_potentially_hazardous")) or rule_hazard.is_hazardous
    raw_reason = data.get("hazard_reason")
    if isinstance(raw_reason, str) and raw_reason.strip().lower() in ("", "null", "none", "n/a"):
        raw_reason = None
    hazard_reason = raw_reason or rule_hazard.warning

    return IdentifyImageResponse(
        object_name=obj_name,
        category=category,
        material=material,
        initial_observations=observations,
        is_potentially_hazardous=is_hazardous,
        hazard_reason=str(hazard_reason).strip() if hazard_reason else None,
    )


def _build_analysis_response(
    data: dict[str, Any],
    input_mode: str,
    fallback_name: str,
    condition_description: str,
) -> AnalysisResponse:
    try:
        parsed = GeminiWasteAnalysisSchema.model_validate(data)
    except Exception as exc:
        logger.warning("Gemini analysis schema validation failed: %s", exc)
        raise GeminiServiceError(
            "AI analysis returned an incomplete structure. Please retry."
        ) from exc

    waste_name = parsed.waste_name.strip() or fallback_name
    material_category = parsed.material_category.strip() or "Household Material"
    material_composition = parsed.material_composition.strip() or material_category
    material_properties = [p.strip() for p in parsed.material_properties if p.strip()][:6]
    condition = parsed.condition.strip() or condition_description

    rule_hazard = assess_hazard(
        waste_name,
        condition_description,
    )
    is_hazardous = parsed.is_hazardous or rule_hazard.is_hazardous

    needs_clarification = bool(parsed.needs_clarification) and not is_hazardous
    clarification_question = (
        parsed.clarification_question.strip()
        if parsed.clarification_question and parsed.clarification_question.strip()
        else None
    )

    if is_hazardous:
        reuse_potential = "Not Suitable for DIY — Certified Recycling Required"
        safety_level = "Hazardous — Authorized Recycling Only"
    elif needs_clarification:
        reuse_potential = "Clarification Needed"
        safety_level = "Clarification Needed"
    else:
        reuse_potential = parsed.reuse_potential.strip() or "Reusable"
        safety_level = parsed.safety_level.strip() or "Safe with Standard Care"

    ai_precautions = [p.strip() for p in parsed.safety_precautions if p.strip()]
    precautions = list(dict.fromkeys([*rule_hazard.precautions, *ai_precautions]))
    if not precautions:
        raise GeminiServiceError(
            "AI response omitted safety precautions. Please retry the analysis."
        )

    if is_hazardous:
        hazard_warning = rule_hazard.warning or (
            parsed.hazard_warning.strip() if parsed.hazard_warning else None
        ) or (
            "Hazardous item detected. Do not attempt DIY reuse or dismantling. "
            "Follow safe containment and take it to an authorized recycling facility."
        )
    else:
        raw_warning = parsed.hazard_warning.strip() if parsed.hazard_warning else ""
        if raw_warning.lower() in ("", "null", "none", "n/a"):
            hazard_warning = None
        else:
            hazard_warning = raw_warning

    recycling_advice = parsed.recycling_advice.strip()
    if is_hazardous and not recycling_advice:
        recycling_advice = hazard_warning

    common_use_items = [u.strip().rstrip(".") for u in parsed.common_uses if u.strip()][:2]
    common_uses_text = (
        ". ".join(common_use_items) + "."
        if common_use_items
        else f"{waste_name} is commonly used as a household or commercial item."
    )

    recommended_products: list[RecommendedProduct] = []
    ideas: list[ReuseIdea] = []

    if not is_hazardous and not needs_clarification:
        for idx, item in enumerate(parsed.recommended_products[:5], start=1):
            pname = item.product_name.strip()
            pdesc = item.description.strip()
            pwhy = item.why_suitable.strip()
            pmats = [m.strip() for m in item.materials_required if m.strip()]
            psteps = [s.strip() for s in item.steps if s.strip()]
            psafe = item.safety_precautions.strip()

            if not (pname and pdesc and pwhy and pmats and psteps):
                continue

            difficulty = _normalize_difficulty(item.difficulty)
            visual_cat = _normalize_visual_category(item.visual_category)
            cost_inr = _normalize_rupee_cost(item.estimated_cost, "₹0–₹200")
            time_req = item.time_required.strip() or "30–45 mins"

            recommended_products.append(
                RecommendedProduct(
                    product_name=pname,
                    description=pdesc,
                    why_suitable=pwhy,
                    materials_required=pmats[:8],
                    steps=psteps[:6],
                    difficulty=difficulty,  # type: ignore[arg-type]
                    safety_precautions=psafe or precautions[0],
                )
            )
            ideas.append(
                ReuseIdea(
                    id=f"idea-{idx}",
                    title=pname,
                    description=pdesc,
                    why_suitable=pwhy,
                    difficulty=difficulty,  # type: ignore[arg-type]
                    estimated_cost=cost_inr,
                    time_required=time_req,
                    materials_required=pmats[:8],
                    steps_preview=psteps[:5],
                    safety_notes=psafe or precautions[0],
                    visual_category=visual_cat,  # type: ignore[arg-type]
                )
            )

        if len(ideas) < 3:
            raise GeminiServiceError(
                "Gemini returned fewer than 3 valid material-specific reuse recommendations. Please retry."
            )

    try:
        est_weight = max(0.05, min(100.0, round(float(parsed.estimated_weight_kg), 2)))
    except (TypeError, ValueError):
        est_weight = 0.35

    return AnalysisResponse(
        input_mode=input_mode,  # type: ignore[arg-type]
        waste_name=waste_name,
        material_category=material_category,
        material_composition=material_composition,
        material_properties=material_properties,
        condition=condition,
        reuse_potential=reuse_potential,
        safety_level=safety_level,
        needs_clarification=needs_clarification,
        clarification_question=clarification_question,
        recommended_products=recommended_products,
        recycling_advice=recycling_advice,
        object_name=waste_name,
        category=material_category,
        material=material_composition,
        common_uses=common_uses_text,
        reusability_status=reuse_potential,
        environmental_impact=parsed.environmental_impact.strip() or recycling_advice,
        condition_summary=condition,
        is_hazardous=is_hazardous,
        hazard_warning=hazard_warning,
        safety_precautions=precautions[:4],
        estimated_weight_kg=est_weight,
        reuse_ideas=ideas,
    )


def _analysis_prompt_rules() -> str:
    return """
STRICT MATERIAL-FIRST ANALYSIS RULES:
1. First identify the EXACT waste item, material category, material composition (if known), physical properties (rigidity, porosity, waterproofing, heat/chemical resistance, fragility), and current physical condition. Never assume two different materials have the same properties and never invent material properties.
2. Check if the item is reusable, recyclable, repairable, or hazardous.
3. If the user's product name or condition description is too vague or ambiguous to identify the material safely (e.g. "old item" or "some waste"), set "needs_clarification": true, provide a clear "clarification_question", and return "recommended_products": [].
4. Set "is_hazardous": true ONLY if the item is a loose/swollen/damaged/unknown-condition battery (especially lithium-ion), a CRT/microwave/high-voltage PSU/capacitor, visibly damaged/burnt/frayed-wire/leaking electronics, a toxic chemical/pressurized can, or sharp shattered glass/medical waste:
   - When "is_hazardous": true, set "safety_level": "Hazardous — Authorized Recycling Only", return "recommended_products": [], and explain in "recycling_advice" and "hazard_warning" why DIY reuse is unsafe and how to safely contain and recycle it at an authorized center.
5. For ALL non-hazardous reusable items—INCLUDING intact, working, or good-condition everyday e-waste (e.g. an intact smartphone, LCD/LED monitor, laptop, tablet, router, keyboard, speaker, or clean unpowered enclosure)—set "is_hazardous": false and recommend 3 to 5 genuinely practical reuse ideas tailored to THIS exact item and condition:
   - For good-condition electronics/e-waste: set "is_hazardous": false, "safety_level": "Caution Required", "reuse_potential": "Reusable", recommend practical functional/software repurposing (e.g., second display, home dashboard, security camera, dedicated media player, Linux workstation) or safe non-electrical housing reuse, and warn not to open sealed batteries or live circuits.
   - Examples of material-specific fit: PET plastic bottles -> self-watering plant pots, vertical garden planters, bird feeders, storage containers; cardboard boxes -> desk organizers, drawer dividers, storage boxes, miniature shelves; coconut shells -> shell planters, decorative bowls, bird feeders, small lampshades; old cotton clothes -> reusable shopping bags, cleaning cloths, cushion covers, braided rugs.
   - Every product MUST explicitly explain in "why_suitable" how the item's/material's properties and condition fit that reuse.
   - NEVER recommend generic filler products or mix ideas from unrelated waste categories just to reach 5 items.
6. Provide exactly 2 concise points in "common_uses", a concise 1-2 sentence "environmental_impact" explaining potential environmental impact, and 4 concise points in "safety_precautions".
7. Format every "estimated_cost" in Indian Rupees (e.g. "₹0", "₹50–₹150").
8. Set "visual_category" accurately from: "planter", "organizer", "lighting", "decor", "feeder", "storage", "craft", "recycling", "furniture", "garden".
"""


def analyze_waste_image(
    image_bytes: bytes,
    mime_type: str,
    condition_description: str,
    identified_object: str | None = None,
    identified_category: str | None = None,
    identified_material: str | None = None,
) -> AnalysisResponse:
    """Analyze an uploaded waste image + mandatory user condition to generate material-accurate recommendations."""
    context_hint = ""
    if identified_object:
        context_hint = (
            f"\nInitial identification hint: Object='{identified_object}', "
            f"Category='{identified_category or ''}', Material='{identified_material or ''}'."
        )

    prompt = f"""
Analyze this waste object image together with the user's reported condition.{context_hint}
User-reported condition: "{condition_description}"
{_analysis_prompt_rules()}
"""
    opt_bytes, opt_mime = _prepare_vision_image(image_bytes, mime_type)
    image_part = types.Part.from_bytes(data=opt_bytes, mime_type=opt_mime)
    data = _call_gemini_json(
        [image_part, prompt],
        "waste analysis",
        response_schema=GeminiWasteAnalysisSchema,
        temperature=0.25,
    )
    return _build_analysis_response(
        data,
        input_mode="image",
        fallback_name=identified_object or "Uploaded Waste Item",
        condition_description=condition_description,
    )


def analyze_waste_text(product_name: str, condition_description: str) -> AnalysisResponse:
    """Analyze a text-described waste item + mandatory condition to generate material-accurate recommendations."""
    prompt = f"""
Analyze this discarded waste item described by the user:
- Waste / Product Name: "{product_name}"
- Condition Description: "{condition_description}"
{_analysis_prompt_rules()}
"""
    data = _call_gemini_json(
        [prompt],
        "waste analysis",
        response_schema=GeminiWasteAnalysisSchema,
        temperature=0.25,
    )
    return _build_analysis_response(
        data,
        input_mode="text",
        fallback_name=product_name,
        condition_description=condition_description,
    )


def generate_diy_tutorial(request: TutorialRequest) -> TutorialResponse:
    """Generate a structured, safety-verified DIY tutorial for a selected reuse idea."""
    rule_hazard = assess_hazard(
        request.object_name,
        request.category,
        request.material,
        request.condition_summary,
        request.selected_idea.title,
    )
    is_hazardous = request.is_hazardous or rule_hazard.is_hazardous

    hazard_directive = ""
    if is_hazardous:
        hazard_directive = (
            "\nCRITICAL SAFETY OVERRIDE: This item is flagged as potentially hazardous. "
            "Do NOT include instructions to open, puncture, cut, heat, solder, charge, rewire, or modify "
            "batteries, electrical circuits, chemical containers, or sharp hazards. Focus the numbered steps "
            "strictly on safe containment, personal protective equipment, locating authorized recycling/e-waste "
            "drop-off centers, or professional assessment."
        )

    prompt = f"""
Create a detailed, beginner-friendly, structured DIY tutorial for the selected project.

Context:
- Original Waste Item: {request.object_name}
- Category: {request.category}
- Material: {request.material}
- Condition Summary: {request.condition_summary}
- Selected Reuse Project: {request.selected_idea.title}
- Project Description: {request.selected_idea.description}
- Target Difficulty: {request.selected_idea.difficulty}
- Estimated Cost: {request.selected_idea.estimated_cost}
- Estimated Time: {request.selected_idea.time_required}
- Known Materials: {", ".join(request.selected_idea.materials_required)}
{hazard_directive}

Return ONLY valid JSON matching:
{{
  "project_name": "{request.selected_idea.title}",
  "overview": "2-3 clear sentences describing what the user will build and how it transforms the original item.",
  "difficulty": "Easy" | "Medium" | "Hard",
  "estimated_cost": "string",
  "completion_time": "string",
  "visual_category": "{request.selected_idea.visual_category}",
  "is_hazardous": {str(is_hazardous).lower()},
  "safety_warning": string or null,
  "safety_precautions": ["precaution 1", "precaution 2", ...],
  "materials": [
    {{
      "name": "Material name",
      "quantity": "e.g. 1 piece / 100 ml",
      "estimated_price": "e.g. ₹0 (reused) or ₹100",
      "essential": true
    }}
  ],
  "steps": [
    {{
      "step_number": 1,
      "title": "Short imperative step title",
      "instruction": "Clear, specific, beginner-friendly instructions tailored to this exact project (2-4 sentences).",
      "tools_needed": ["Tool 1", "Tool 2"],
      "precaution": "Specific safety precaution for this step or null",
      "visual_caption": "Concise description of what this stage diagram/illustration shows",
      "visual_type": "inspect" | "safety" | "prep" | "cut" | "assemble" | "finish"
    }}
  ],
  "improvement_tips": ["Tip 1 to upgrade durability or appearance", "Tip 2", "Tip 3"],
  "youtube_query": "concise YouTube search query for DIY tutorial e.g. DIY plastic bottle self watering planter"
}}
Generate between 5 and 7 numbered steps. Make every step specific to {request.selected_idea.title} using {request.object_name}.
"""
    data = _call_gemini_json([prompt], "DIY tutorial generation")

    materials_raw = data.get("materials") or []
    materials = []
    for item in materials_raw:
        if not isinstance(item, dict) or not item.get("name"):
            continue
        materials.append(
            {
                "name": str(item["name"]).strip(),
                "quantity": str(item.get("quantity") or "1 unit").strip(),
                "estimated_price": str(item.get("estimated_price") or "Low / Owned").strip(),
                "essential": bool(item.get("essential", True)),
            }
        )
    if not materials:
        materials = [
            {
                "name": request.object_name,
                "quantity": "1 item",
                "estimated_price": "Free (existing waste)",
                "essential": True,
            }
        ]

    steps_raw = data.get("steps") or []
    steps = []
    for idx, step in enumerate(steps_raw, start=1):
        if not isinstance(step, dict):
            continue
        tools = [str(t).strip() for t in (step.get("tools_needed") or []) if str(t).strip()]
        steps.append(
            {
                "step_number": idx,
                "title": str(step.get("title") or f"Step {idx}").strip(),
                "instruction": str(step.get("instruction") or "").strip(),
                "tools_needed": tools,
                "precaution": str(step["precaution"]).strip() if step.get("precaution") else None,
                "visual_caption": str(
                    step.get("visual_caption") or f"Illustration for step {idx}"
                ).strip(),
                "visual_type": _normalize_step_type(step.get("visual_type")),
            }
        )

    if len(steps) < 3:
        raise GeminiServiceError(
            "Tutorial generation returned incomplete steps. Please retry."
        )

    ai_precautions = [
        str(p).strip() for p in (data.get("safety_precautions") or []) if str(p).strip()
    ]
    precautions = list(dict.fromkeys([*rule_hazard.precautions, *ai_precautions]))
    if not precautions:
        precautions = [
            "Work on a clean, flat, well-lit surface.",
            "Keep sharp tools away from hands and wear safety glasses when cutting.",
        ]

    final_hazardous = is_hazardous or bool(data.get("is_hazardous"))
    safety_warning = rule_hazard.warning or (
        str(data["safety_warning"]).strip() if data.get("safety_warning") else None
    )
    if final_hazardous and not safety_warning:
        safety_warning = (
            "Potentially hazardous waste item: do not attempt risky disassembly or electrical/chemical modifications. "
            "Follow authorized recycling or professional assessment steps."
        )

    tips = [str(t).strip() for t in (data.get("improvement_tips") or []) if str(t).strip()]
    if not tips:
        tips = [
            "Test stability and cleanliness before placing the finished item in daily use.",
            "Seal or finish exposed surfaces with eco-friendly non-toxic paint if desired.",
        ]

    yt_query = str(
        data.get("youtube_query")
        or f"DIY {request.selected_idea.title} from {request.object_name}"
    ).strip()

    return TutorialResponse(
        project_name=str(data.get("project_name") or request.selected_idea.title).strip(),
        overview=str(data.get("overview") or request.selected_idea.description).strip(),
        difficulty=_normalize_difficulty(data.get("difficulty") or request.selected_idea.difficulty),
        estimated_cost=_normalize_rupee_cost(
            data.get("estimated_cost") or request.selected_idea.estimated_cost, "₹0–₹250"
        ),
        completion_time=str(data.get("completion_time") or request.selected_idea.time_required).strip(),
        visual_category=_normalize_visual_category(
            data.get("visual_category") or request.selected_idea.visual_category
        ),
        is_hazardous=final_hazardous,
        safety_warning=safety_warning,
        safety_precautions=precautions[:8],
        materials=materials,
        steps=steps,
        improvement_tips=tips[:5],
        youtube_query=yt_query,
    )


def chat_about_waste(request: WasteChatRequest) -> WasteChatResponse:
    """Answer follow-up user questions while retaining full context of the analyzed item."""
    rule_hazard = assess_hazard(
        request.object_name,
        request.category,
        request.material,
        request.condition_summary,
        request.message,
    )
    is_hazardous = request.is_hazardous or rule_hazard.is_hazardous

    history_lines = []
    for msg in request.history[-10:]:
        speaker = "User" if msg.role == "user" else "ReUseHub AI"
        history_lines.append(f"{speaker}: {msg.content}")
    history_block = "\n".join(history_lines) if history_lines else "None yet."

    hazard_note = ""
    if is_hazardous:
        hazard_note = (
            "\nCRITICAL SAFETY CONSTRAINT: This item is flagged as potentially hazardous. "
            "Never suggest dismantling, puncturing, heating, soldering, charging, or repurposing "
            "batteries, damaged electronics, chemicals, or sharp hazards into DIY gadgets. "
            "Explain the hazard clearly and direct the user to certified recycling or professional assessment."
        )

    prompt = f"""
You are answering a follow-up question in the ReUseHub AI item chat assistant.

Currently Analyzed Item Context:
- Identified Item: {request.object_name}
- Category: {request.category}
- Material: {request.material}
- Common Uses: {request.common_uses or 'Not specified'}
- Reusability Status: {request.reusability_status or 'Evaluate carefully'}
- Environmental Impact: {request.environmental_impact or 'Not specified'}
- Condition Summary: {request.condition_summary}
- Hazardous Flag: {is_hazardous}
- Hazard Warning: {request.hazard_warning or rule_hazard.warning or 'None'}
- Safety Precautions: {', '.join(request.safety_precautions) or 'Standard workshop care'}
- Suggested Projects: {', '.join(request.reuse_ideas_summary) or 'None listed'}
{hazard_note}

Previous Conversation:
{history_block}

User's New Question:
{request.message}

Respond helpfully, concisely, and practically in 2–5 short sentences or clean bullet points tailored specifically to {request.object_name} and its reported condition.
"""

    reply_text = _generate_with_failover(
        contents=[prompt],
        config=types.GenerateContentConfig(
            temperature=0.4,
            system_instruction=SAFETY_SYSTEM_INSTRUCTION,
        ),
        action_label="chat response",
        timeout_ms=20000,
    ).strip()
    if not reply_text:
        raise GeminiServiceError("Gemini returned an empty reply. Please try asking again.")

    return WasteChatResponse(
        reply=reply_text,
        is_hazardous_reminder=is_hazardous,
    )


def translate_tutorial_content(request: TutorialTranslateRequest) -> TutorialTranslateResponse:
    """Translate the tutorial guidance and TutorialPage UI labels into the requested Indian language."""
    tut = request.tutorial
    payload_for_prompt = {
        "source_item_name": request.source_item_name,
        "project_name": tut.project_name,
        "overview": tut.overview,
        "difficulty_label": tut.difficulty,
        "completion_time": tut.completion_time,
        "safety_warning": tut.safety_warning,
        "safety_precautions": tut.safety_precautions,
        "materials": [m.model_dump() for m in tut.materials],
        "steps": [s.model_dump() for s in tut.steps],
        "improvement_tips": tut.improvement_tips,
        "ui_labels": {
            "back_to_suggestions": "Back to 5 Suggestions",
            "dashboard": "Dashboard",
            "source_item": "Source Item",
            "safety_warning_title": "Safety Warning — Hazardous Material Detected",
            "safety_precautions_title": "Safety Precautions Before You Begin",
            "diy_project_overview": "DIY Project Overview",
            "difficulty_label": "Difficulty",
            "est_cost_label": "Est. Cost",
            "time_label": "Time",
            "mark_completed": "Mark Project as Completed",
            "completed_recorded": "Completed & Recorded in Impact",
            "step_by_step_instructions": "Step-by-Step Instructions",
            "step_label": "Step",
            "of_label": "of",
            "tools_for_step": "Tools / Materials for This Step",
            "precaution_label": "Precaution",
            "previous_step": "Previous Step",
            "next_step": "Next Step",
            "finish_mark_complete": "Finish & Mark Complete",
            "project_completed": "Project Completed",
            "pro_tips_title": "Pro Tips to Upgrade Your Finished Project",
            "required_materials": "Required Materials",
            "essential_label": "Essential",
            "optional_label": "Optional",
            "qty_label": "Qty",
            "est_label": "Est.",
            "video_guides": "Video Guides",
            "related_youtube": "Related YouTube DIY Tutorials",
            "open_youtube_search": "Open YouTube Search",
            "play_tutorial": "Play Tutorial",
        },
    }

    prompt = f"""
Translate ALL user-facing text in the following DIY tutorial JSON into natural, clear, accurate {request.target_language}.

STRICT RULES:
1. Translate into {request.target_language} script (native script, easy for everyday readers to follow).
2. Keep exact structure, array lengths, step_number integers, essential booleans, visual_type strings, and Indian Rupee prices (₹ amounts) intact.
3. Set "target_language" to "{request.target_language}".
4. Do NOT leave English sentences untranslated inside project_name, overview, safety_precautions, materials, steps, improvement_tips, or ui_labels.

JSON to translate:
{json.dumps(payload_for_prompt, ensure_ascii=False)}
"""

    data = _call_gemini_json(
        [prompt],
        f"tutorial translation to {request.target_language}",
        response_schema=TutorialTranslateResponse,
        temperature=0.15,
        timeout_ms=35000,
    )
    data["target_language"] = request.target_language
    return TutorialTranslateResponse.model_validate(data)
