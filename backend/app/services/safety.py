"""Deterministic safety guardrails for ReUseHub AI.

Ensures hazardous waste items (lithium-ion batteries, damaged electronics,
chemicals, pressurized containers, sharp/medical items) always receive explicit
safety warnings and never receive dangerous DIY modification instructions.
"""

from dataclasses import dataclass
import re


@dataclass(frozen=True)
class HazardAssessment:
    is_hazardous: bool
    category: str | None
    warning: str | None
    precautions: list[str]


_HAZARD_RULES: list[tuple[str, re.Pattern[str], str, list[str]]] = [
    (
        "battery",
        re.compile(
            r"\b(lithium[\s-]*ion|li[\s-]*ion|lipo|lithium\s+battery|swollen\s+battery|"
            r"power\s*bank|laptop\s+battery|phone\s+battery|ev\s+battery|car\s+battery|"
            r"lead[\s-]*acid|rechargeable\s+cell|18650|battery\s+pack)\b",
            re.IGNORECASE,
        ),
        (
            "Potential Battery / Fire Hazard: Never open, puncture, crush, heat, solder, "
            "charge, dismantle, or modify lithium-ion or damaged batteries. They pose severe "
            "fire, explosion, and toxic chemical risks. Tape terminals with non-conductive tape "
            "and take the item to an authorized battery or e-waste recycling center."
        ),
        [
            "Do NOT cut, puncture, bend, heat, or dismantle any battery cell or pack.",
            "Keep away from water, metal objects, and heat sources.",
            "Place damaged or swollen batteries in a non-flammable container outdoors if safe, and contact an authorized e-waste/hazardous waste facility.",
            "Do not attempt to recharge or wire salvaged battery cells for DIY projects.",
        ],
    ),
    (
        "electronics",
        re.compile(
            r"\b(crt|cathode|microwave|capacitor|high[\s-]*voltage|"
            r"power\s+supply|psu|inverter|toaster|kettle|heater|"
            r"damaged\s+electronics|frayed\s+wire|exposed\s+wiring|burnt\s+smell|"
            r"short\s+circuit|sparking|smoke|water\s+damaged|cracked\s+screen|"
            r"broken\s+electronics|leaking\s+capacitor)\b",
            re.IGNORECASE,
        ),
        (
            "Electrical / E-Waste Safety Notice: Visual inspection alone cannot verify "
            "electrical safety. Damaged electronics, power supplies, capacitors, and CRT "
            "components can retain dangerous charges or contain toxic heavy metals. Do not "
            "power on, rewire, or dismantle high-voltage parts without a qualified technician."
        ),
        [
            "Never assume an electronic device is safe or unpowered based only on a photo.",
            "Do NOT disassemble power supplies, CRT displays, microwaves, or sealed lithium devices.",
            "Any creative reuse must be limited to strictly non-electrical external housings only after professional assessment or safe e-waste recycling of internal components.",
            "Drop off internal electronics and circuit boards at a certified e-waste recycler.",
        ],
    ),
    (
        "chemical",
        re.compile(
            r"\b(chemical|solvent|acid|bleach|ammonia|pesticide|herbicide|paint\s+thinner|"
            r"motor\s+oil|fuel|gasoline|kerosene|propane|aerosol|pressurized\s+can|"
            r"mercury|thermometer|fluorescent\s+tube|cfl|asbestos|oil[\s-]*based\s+paint)\b",
            re.IGNORECASE,
        ),
        (
            "Chemical / Toxic / Pressurized Waste Hazard: Containers holding or previously "
            "containing toxic chemicals, fuels, heavy metals (like mercury), or pressurized "
            "gases should never be cut, heated, or reused for food, plants, or indoor crafts. "
            "Bring them to a municipal household hazardous waste (HHW) drop-off."
        ),
        [
            "Never cut, drill, or heat pressurized aerosol cans or fuel containers.",
            "Do not reuse chemical or paint containers for planters, pet items, or food storage.",
            "Wear chemical-resistant gloves and keep the area well-ventilated if handling intact sealed containers.",
            "Dispose of hazardous chemicals through authorized municipal HHW collection programs.",
        ],
    ),
    (
        "sharp",
        re.compile(
            r"\b(razor|scalpel|syringe|needle|medical\s+waste|broken\s+glass\s+shards|"
            r"shattered\s+glass|broken\s+mirror|rusty\s+blade|saw\s+blade|box\s+cutter)\b",
            re.IGNORECASE,
        ),
        (
            "Sharp / Biohazard Safety Notice: Broken glass, rusty blades, and sharp medical "
            "or industrial items pose severe laceration or contamination risks. Do not handle "
            "with bare hands; prioritize safe containment and authorized recycling or sharps disposal."
        ),
        [
            "Wear heavy-duty cut-resistant gloves and eye protection before touching sharp debris.",
            "Never attempt DIY cutting or grinding on shattered glass or corroded blades.",
            "Wrap sharp edges securely in thick cardboard or a puncture-proof container labeled for safe disposal.",
        ],
    ),
]


def assess_hazard(*texts: str | None) -> HazardAssessment:
    """Evaluate object name, material, and condition text for known hazards."""
    combined = " ".join(t.strip() for t in texts if t and t.strip())
    if not combined:
        return HazardAssessment(False, None, None, [])

    matched_categories: list[str] = []
    warnings: list[str] = []
    precautions: list[str] = []

    for category, pattern, warning, rules in _HAZARD_RULES:
        if pattern.search(combined):
            matched_categories.append(category)
            warnings.append(warning)
            for rule in rules:
                if rule not in precautions:
                    precautions.append(rule)

    if not matched_categories:
        return HazardAssessment(False, None, None, [])

    return HazardAssessment(
        is_hazardous=True,
        category=", ".join(matched_categories),
        warning=" ".join(warnings),
        precautions=precautions,
    )
