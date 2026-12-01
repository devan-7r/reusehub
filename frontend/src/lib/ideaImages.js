export const IDEA_PRODUCT_IMAGES = {
  planter: '/ideas/planter.jpg',
  garden: '/ideas/garden.jpg',
  feeder: '/ideas/feeder.jpg',
  organizer: '/ideas/organizer.jpg',
  lighting: '/ideas/lighting.jpg',
  decor: '/ideas/decor.jpg',
  storage: '/ideas/storage.jpg',
  craft: '/ideas/craft.jpg',
  furniture: '/ideas/furniture.jpg',
  recycling: '/ideas/recycling.jpg',
};

const PRODUCT_RULES = [
  { kind: 'hazard', pattern: /\b(battery|batteries|lithium|li-ion|e-waste|circuit|charger|phone|laptop|cfl|chemical|paint can|aerosol)\b/ },
  { kind: 'coconut', pattern: /\b(coconut|coconut shell|coir|husk)\b/ },
  { kind: 'glass', pattern: /\b(glass|borosilicate|mason jar|jam jar|pickle jar|wine bottle|beer bottle|mirror|glassware)\b/ },
  { kind: 'plastic', pattern: /\b(plastic|pet|hdpe|pp|pvc|polypropylene|jug|detergent|shampoo|soda bottle|water bottle|pet bottle)\b/ },
  { kind: 'metal', pattern: /\b(tin|tin can|aluminum|aluminium|steel|metal|soda can|beverage can|copper|iron|brass)\b/ },
  { kind: 'wood', pattern: /\b(wood|wooden|oak|pine|timber|log|plank|pallet|bamboo|plywood|driftwood|teak)\b/ },
  { kind: 'paper', pattern: /\b(newspaper|magazine|waste paper|office paper|printing paper|origami|papier|notebook|paper)\b/ },
  { kind: 'cardboard', pattern: /\b(cardboard|carton|corrugated|cereal box|shoebox|kraft)\b/ },
  { kind: 'fabric', pattern: /\b(denim|jeans|fabric|cotton|cloth|t-shirt|shirt|textile|sweater|linen|towel|sock|curtain)\b/ },
  { kind: 'ceramic', pattern: /\b(ceramic|porcelain|mug|cup|teacup|plate|bowl|terracotta|earthenware|pottery)\b/ },
  { kind: 'rubber', pattern: /\b(tire|tyre|rubber|sneaker|shoe|sole|flip-flop)\b/ },
];

/**
 * Detects the source waste product/material family.
 * Checks objectName + material FIRST so secondary materials in project descriptions
 * (e.g. "wooden shelf" for a glass jar project) never override the main item.
 */
export function detectProductKind(objectName = '', material = '', extraText = '') {
  const primary = `${objectName} ${material}`.toLowerCase();
  for (const rule of PRODUCT_RULES) {
    if (rule.pattern.test(primary)) {
      return rule.kind;
    }
  }

  // Fallback check if objectName/material was very generic (e.g. "Bottle" or "Box")
  if (/\b(jar|bottle)\b/.test(primary)) {
    if (/\b(plastic|pet)\b/.test(extraText.toLowerCase())) return 'plastic';
    return 'glass';
  }

  const secondary = `${primary} ${extraText}`.toLowerCase();
  for (const rule of PRODUCT_RULES) {
    if (rule.pattern.test(secondary)) {
      return rule.kind;
    }
  }
  return 'generic';
}

/**
 * Detects the finished end-product archetype from the idea title first,
 * falling back to description and visual_category.
 */
export function detectIdeaArchetype(idea = {}, objectName = '', material = '') {
  const titleText = (idea?.title || '').toLowerCase();
  const fullText = `${titleText} ${idea?.description || ''}`.toLowerCase();
  const productKind = detectProductKind(objectName, material, fullText);

  const matchOrder = [
    { archetype: 'spice_storage', pattern: /\b(spice|pantry|grain|canister|condiment|dry food|kitchen jar|rice|tea|coffee|sugar|flour)\b/ },
    { archetype: 'bird_feeder', pattern: /\b(bird feeder|birdhouse|feeder|hummingbird|seed feeder|birdbath)\b/ },
    { archetype: 'bug_hotel', pattern: /\b(bug hotel|bee house|insect|wildlife habitat|pollinator)\b/ },
    { archetype: 'wind_chime', pattern: /\b(wind chime|chime|suncatcher|mobile|bell)\b/ },
    { archetype: 'watering_tool', pattern: /\b(watering|drip|irrigator|sprinkler|funnel|scoop|sprayer)\b/ },
    { archetype: 'coaster_tray', pattern: /\b(coaster|tray|trivet|mosaic|serving board|dish)\b/ },
    { archetype: 'shelf_rack', pattern: /\b(wall shelf|bookcase|tool rack|spice rack|coat rack|rack|ledge|stand)\b/ },
    { archetype: 'planter', pattern: /\b(planter|succulent|herb|terrarium|flowerpot|hydroponic|seedling|pot)\b/ },
    { archetype: 'lighting', pattern: /\b(lamp|lantern|light|fairy|candle|luminary|chandelier|sconce|tea light)\b/ },
    { archetype: 'decor', pattern: /\b(vase|centerpiece|bouquet|flower bottle|wall art|frame|mirror|ornament|decor)\b/ },
    { archetype: 'garden_edging', pattern: /\b(edging|border|fence|trench|pathway|stepping stone|mulch|compost|raised bed)\b/ },
    { archetype: 'furniture', pattern: /\b(stool|bench|chair|side table|coffee table|ottoman|furniture)\b/ },
    { archetype: 'fabric_craft', pattern: /\b(tote|bag|pouch|pillow|cushion|apron|mat|rug|quilt|sleeve)\b/ },
    { archetype: 'organizer', pattern: /\b(organizer|organiser|pen|pencil|desk|stationery|brush holder|caddy|utensil holder|cutlery)\b/ },
    { archetype: 'storage', pattern: /\b(basket|crate|bin|storage|box|drawer|container|tub)\b/ },
    { archetype: 'recycling', pattern: /\b(recycle|recycling|e-waste|drop-off|authorized|disposal|containment|safe storage)\b/ },
  ];

  // Match title first for strongest signal, then fullText
  for (const rule of matchOrder) {
    if (rule.pattern.test(titleText)) return { archetype: rule.archetype, productKind };
  }
  for (const rule of matchOrder) {
    if (rule.pattern.test(fullText)) return { archetype: rule.archetype, productKind };
  }

  return { archetype: idea?.visual_category || 'craft', productKind };
}

/**
 * Strictly uses a studio JPG ONLY when both the project archetype AND the source product material
 * genuinely match that photo; otherwise uses a custom SVG tailored to the exact item & project.
 */
function pickVisualForIdea(idea, objectName, material, usedPhotos) {
  const { archetype, productKind } = detectIdeaArchetype(idea, objectName, material);
  const titleLower = (idea?.title || '').toLowerCase();

  const tryPhoto = (photoKey) => {
    if (!photoKey || usedPhotos.has(photoKey)) return null;
    usedPhotos.add(photoKey);
    return { type: 'photo', src: IDEA_PRODUCT_IMAGES[photoKey], archetype, productKind };
  };

  if (archetype === 'recycling' || productKind === 'hazard') {
    const p = tryPhoto('recycling');
    if (p) return p;
  }

  // planter.jpg shows a glass jar with succulents
  if (archetype === 'planter' && productKind === 'glass') {
    const p = tryPhoto('planter');
    if (p) return p;
  }

  // decor.jpg shows a twine-wrapped glass bottle vase with dried stems
  if (archetype === 'decor' && productKind === 'glass' && /\b(vase|twine|bottle|flower|stem|bouquet|centerpiece)\b/.test(titleLower)) {
    const p = tryPhoto('decor');
    if (p) return p;
  }

  // lighting.jpg shows a glass jar lantern with twine & fairy lights
  if (archetype === 'lighting' && productKind === 'glass') {
    const p = tryPhoto('lighting');
    if (p) return p;
  }

  // organizer.jpg shows a painted tin can + cardboard tubes desk organizer
  if (archetype === 'organizer' && (productKind === 'metal' || productKind === 'cardboard')) {
    const p = tryPhoto('organizer');
    if (p) return p;
  }

  // storage.jpg shows a woven basket & shelf storage
  if (archetype === 'storage' && (productKind === 'fabric' || productKind === 'cardboard' || productKind === 'wood')) {
    const p = tryPhoto('storage');
    if (p) return p;
  }

  // garden.jpg shows wooden garden border edging
  if (archetype === 'garden_edging' && productKind === 'wood' && /\b(edging|border|fence|bed)\b/.test(titleLower)) {
    const p = tryPhoto('garden');
    if (p) return p;
  }

  // feeder.jpg shows a wooden bug hotel / bee house
  if (archetype === 'bug_hotel' && productKind === 'wood') {
    const p = tryPhoto('feeder');
    if (p) return p;
  }

  // furniture.jpg shows a wooden stool
  if (archetype === 'furniture' && productKind === 'wood' && /\b(stool|table|bench|chair)\b/.test(titleLower)) {
    const p = tryPhoto('furniture');
    if (p) return p;
  }

  // craft.jpg shows a paper-pulp trinket tray
  if (archetype === 'craft' && (productKind === 'cardboard' || productKind === 'paper')) {
    const p = tryPhoto('craft');
    if (p) return p;
  }

  return { type: 'svg', archetype, productKind };
}

/**
 * Resolves relatable, material-accurate visuals for all 5 ideas.
 */
export function assignIdeaVisuals(ideas = [], objectName = '', material = '') {
  const usedPhotos = new Set();
  return ideas.map((idea) => pickVisualForIdea(idea, objectName, material, usedPhotos));
}

/**
 * Returns the matching visual for the selected idea on TutorialPage.
 */
export function getSelectedIdeaVisual(
  ideas = [],
  selectedIdea = null,
  tutorial = null,
  objectName = '',
  material = ''
) {
  if (Array.isArray(ideas) && ideas.length > 0 && selectedIdea) {
    const mapped = assignIdeaVisuals(ideas, objectName, material);
    const idx = ideas.findIndex(
      (item) =>
        (selectedIdea.id && item.id === selectedIdea.id) ||
        (selectedIdea.title && item.title === selectedIdea.title)
    );
    if (idx >= 0 && mapped[idx]) {
      return mapped[idx];
    }
  }

  return assignIdeaVisuals(
    [
      {
        title: tutorial?.project_name || selectedIdea?.title || '',
        description: tutorial?.overview || selectedIdea?.description || '',
        visual_category: tutorial?.visual_category || selectedIdea?.visual_category || 'craft',
      },
    ],
    objectName,
    material
  )[0];
}

const STEP_KEYWORD_RULES = [
  { key: 'dig', keywords: ['trench', 'dig', 'soil', 'backfill', 'lawn', 'ground', 'bury', 'garden bed', 'tamp', 'plant', 'potting'] },
  { key: 'drill', keywords: ['drill', 'screw', 'pilot hole', 'bore', 'fastener', 'pierce', 'punch hole', 'drainage hole'] },
  { key: 'paint', keywords: ['paint', 'sealant', 'varnish', 'stain', 'coat', 'primer', 'brush on', 'decorate', 'twine', 'wrap', 'label', 'chalkboard'] },
  { key: 'prep', keywords: ['scrub', 'clean', 'wash', 'rinse', 'soap', 'mud', 'moss', 'debris', 'dry', 'wipe', 'sand', 'soak', 'remove label'] },
  { key: 'safety', keywords: ['safety', 'gloves', 'goggles', 'mask', 'hazard', 'protective', 'recycle', 'drop-off', 'containment', 'sharp edge', 'smooth edge'] },
  { key: 'cut', keywords: ['cut', 'score', 'glass cutter', 'saw', 'trim', 'slice', 'chisel', 'carve', 'hollow', 'scissors', 'knife', 'snap', 'split'] },
  { key: 'inspect', keywords: ['inspect', 'measure', 'mark', 'check', 'assess', 'rot', 'crack', 'pest', 'test fit'] },
  { key: 'assemble', keywords: ['assemble', 'attach', 'glue', 'join', 'mount', 'place', 'mallet', 'secure', 'arrange', 'fit', 'fill', 'insert', 'wick', 'cork', 'hang', 'string'] },
  { key: 'finish', keywords: ['finish', 'final', 'polish', 'ready', 'display', 'test stability', 'enjoy'] },
];

/**
 * Determines the most appropriate visual stage key for a tutorial step.
 */
export function getStepVisualKind(step) {
  const haystack = `${step?.title || ''} ${step?.instruction || ''} ${step?.visual_caption || ''} ${(step?.tools_needed || []).join(' ')}`.toLowerCase();

  for (const rule of STEP_KEYWORD_RULES) {
    if (rule.keywords.some((kw) => haystack.includes(kw))) {
      return rule.key;
    }
  }

  return step?.visual_type || 'assemble';
}

/**
 * Ensures any estimated cost string displays in Indian Rupees (₹).
 */
export function formatCostInRupees(value) {
  const text = String(value || '').trim();
  if (!text) return '₹0–₹250';
  if (text.includes('₹')) return text;

  if (/\b(?:rs\.?|inr)\b/i.test(text)) {
    return text.replace(/\b(?:rs\.?|inr)\s*/gi, '₹').trim();
  }

  if (text.includes('$')) {
    return text.replace(/\$\s*(\d+(?:\.\d+)?)/g, (_, numStr) => {
      const amount = Number(numStr);
      if (!Number.isFinite(amount) || amount <= 0) return '₹0';
      const inr = Math.max(20, Math.round((amount * 85) / 10) * 10);
      return `₹${inr}`;
    });
  }

  if (/^\d+(?:\s*[-–—]\s*\d+)?$/.test(text)) {
    return text
      .split(/\s*[-–—]\s*/)
      .map((part) => `₹${part}`)
      .join('–');
  }

  return text;
}
