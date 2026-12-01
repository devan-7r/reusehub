import {
  CheckCircle2,
  ClipboardCheck,
  Hammer,
  Paintbrush,
  Scissors,
  ShieldAlert,
  Sparkles,
  Sprout,
  Wrench,
} from 'lucide-react';
import { detectProductKind, getStepVisualKind } from '../lib/ideaImages';

const PRODUCT_LABELS = {
  glass: 'Glass Container',
  plastic: 'Plastic Bottle',
  metal: 'Metal Can',
  wood: 'Wood Piece',
  coconut: 'Coconut Shell',
  paper: 'Waste Paper',
  cardboard: 'Cardboard Box',
  fabric: 'Upcycled Fabric',
  ceramic: 'Ceramic Piece',
  rubber: 'Rubber / Tire',
  hazard: 'Hazardous Item',
  generic: 'Upcycled Item',
};

const PRODUCT_PALETTE = {
  glass: { body: '#d1fae5', stroke: '#059669', highlight: '#ffffff', accent: '#6ee7b7', cap: '#b45309' },
  plastic: { body: '#e0f2fe', stroke: '#0284c7', highlight: '#ffffff', accent: '#7dd3fc', cap: '#059669' },
  metal: { body: '#e2e8f0', stroke: '#475569', highlight: '#f8fafc', accent: '#94a3b8', cap: '#334155' },
  wood: { body: '#d97706', stroke: '#78350f', highlight: '#fde68a', accent: '#b45309', cap: '#78350f' },
  coconut: { body: '#78350f', stroke: '#451a03', highlight: '#d97706', accent: '#92400e', cap: '#451a03' },
  paper: { body: '#f8fafc', stroke: '#64748b', highlight: '#ffffff', accent: '#cbd5e1', cap: '#475569' },
  cardboard: { body: '#fde68a', stroke: '#b45309', highlight: '#fef3c7', accent: '#d97706', cap: '#92400e' },
  fabric: { body: '#93c5fd', stroke: '#1d4ed8', highlight: '#dbeafe', accent: '#3b82f6', cap: '#1e40af' },
  ceramic: { body: '#fed7aa', stroke: '#c2410c', highlight: '#fff7ed', accent: '#fb923c', cap: '#9a3412' },
  rubber: { body: '#374151', stroke: '#111827', highlight: '#9ca3af', accent: '#4b5563', cap: '#1f2937' },
  hazard: { body: '#fee2e2', stroke: '#dc2626', highlight: '#ffffff', accent: '#f87171', cap: '#991b1b' },
  generic: { body: '#d1fae5', stroke: '#059669', highlight: '#ffffff', accent: '#34d399', cap: '#047857' },
};

function ProductSilhouette({ productKind, x = 110, y = 44, scale = 1 }) {
  const pal = PRODUCT_PALETTE[productKind] || PRODUCT_PALETTE.generic;

  return (
    <g transform={`translate(${x}, ${y}) scale(${scale})`}>
      {productKind === 'glass' && (
        <>
          <rect x="26" y="0" width="20" height="10" rx="3" fill={pal.cap} />
          <path
            d="M24 10 H48 V24 L62 42 V92 C62 96 58 100 54 100 H18 C14 100 10 96 10 92 V42 L24 24 Z"
            fill={pal.body}
            stroke={pal.stroke}
            strokeWidth="3"
          />
          <line x1="18" y1="46" x2="18" y2="88" stroke={pal.highlight} strokeWidth="3.5" strokeLinecap="round" opacity="0.85" />
          <rect x="20" y="56" width="32" height="22" rx="4" fill="#ffffff" fillOpacity="0.7" />
        </>
      )}

      {productKind === 'plastic' && (
        <>
          <rect x="26" y="0" width="20" height="9" rx="3" fill={pal.cap} />
          <path
            d="M25 9 H47 L58 34 V90 C58 96 53 100 47 100 H25 C19 100 14 96 14 90 V34 Z"
            fill={pal.body}
            stroke={pal.stroke}
            strokeWidth="3"
          />
          {[46, 62, 78].map((ry) => (
            <line key={ry} x1="16" y1={ry} x2="56" y2={ry} stroke={pal.accent} strokeWidth="2.5" />
          ))}
          <line x1="21" y1="38" x2="21" y2="84" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </>
      )}

      {productKind === 'metal' && (
        <>
          <rect x="14" y="16" width="44" height="82" rx="6" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <ellipse cx="36" cy="16" rx="22" ry="6" fill={pal.highlight} stroke={pal.stroke} strokeWidth="2.5" />
          {[34, 48, 62, 76].map((ry) => (
            <line key={ry} x1="16" y1={ry} x2="56" y2={ry} stroke={pal.accent} strokeWidth="2" />
          ))}
        </>
      )}

      {productKind === 'wood' && (
        <>
          <rect x="-12" y="34" width="110" height="44" rx="7" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <line x1="0" y1="48" x2="84" y2="48" stroke={pal.highlight} strokeWidth="2.5" opacity="0.55" />
          <line x1="6" y1="62" x2="72" y2="62" stroke={pal.stroke} strokeWidth="2" strokeDasharray="10 6" opacity="0.6" />
        </>
      )}

      {productKind === 'coconut' && (
        <>
          <path d="M6 48 C6 90 74 90 74 48 Z" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <ellipse cx="40" cy="48" rx="34" ry="10" fill="#fef3c7" stroke={pal.stroke} strokeWidth="2.5" />
          <ellipse cx="40" cy="49" rx="26" ry="6" fill="#92400e" opacity="0.35" />
        </>
      )}

      {productKind === 'paper' && (
        <>
          <rect x="10" y="18" width="60" height="76" rx="4" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
          <line x1="20" y1="34" x2="58" y2="34" stroke={pal.accent} strokeWidth="2.5" />
          <line x1="20" y1="48" x2="54" y2="48" stroke={pal.accent} strokeWidth="2.5" />
          <line x1="20" y1="62" x2="58" y2="62" stroke={pal.accent} strokeWidth="2.5" />
        </>
      )}

      {productKind === 'cardboard' && (
        <>
          <rect x="4" y="22" width="76" height="68" rx="6" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <path d="M4 34 H80" stroke={pal.stroke} strokeWidth="2.5" />
          <line x1="42" y1="22" x2="42" y2="90" stroke={pal.accent} strokeWidth="2" strokeDasharray="6 4" />
        </>
      )}

      {productKind === 'fabric' && (
        <>
          <path
            d="M12 22 L30 14 H54 L72 22 L64 46 L56 42 V92 H28 V42 L20 46 Z"
            fill={pal.body}
            stroke={pal.stroke}
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <line x1="34" y1="30" x2="50" y2="30" stroke={pal.highlight} strokeWidth="2" strokeDasharray="4 3" />
        </>
      )}

      {productKind === 'ceramic' && (
        <>
          <path d="M58 40 C74 40 74 74 58 74" fill="none" stroke={pal.stroke} strokeWidth="5" />
          <rect x="14" y="26" width="46" height="66" rx="10" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <ellipse cx="37" cy="26" rx="23" ry="6" fill={pal.highlight} stroke={pal.stroke} strokeWidth="2.5" />
        </>
      )}

      {productKind === 'rubber' && (
        <>
          <circle cx="40" cy="58" r="36" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="40" cy="58" r="16" fill="#ecfdf5" stroke={pal.accent} strokeWidth="3" />
        </>
      )}

      {productKind === 'hazard' && (
        <>
          <rect x="14" y="22" width="52" height="68" rx="8" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="28" y="14" width="24" height="8" rx="2" fill={pal.cap} />
          <path d="M40 40 L31 58 H41 L37 74 L49 54 H39 Z" fill="#dc2626" />
        </>
      )}

      {productKind === 'generic' && (
        <>
          <rect x="12" y="20" width="54" height="74" rx="12" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="22" y="12" width="34" height="10" rx="4" fill={pal.cap} />
          <line x1="20" y1="36" x2="20" y2="80" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
        </>
      )}
    </g>
  );
}

function EndProductArtwork({ archetype, productKind }) {
  const pal = PRODUCT_PALETTE[productKind] || PRODUCT_PALETTE.generic;

  switch (archetype) {
    case 'spice_storage':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="26" y="140" width="268" height="14" rx="5" fill="#b45309" />
          <rect x="26" y="140" width="268" height="4" rx="2" fill="#d97706" />
          {[
            { x: 54, spice: '#ea580c', label: 'CHILI' },
            { x: 128, spice: '#eab308', label: 'TURMERIC' },
            { x: 202, spice: '#16a34a', label: 'HERBS' },
          ].map(({ x, spice, label }) => (
            <g key={label} transform={`translate(${x}, 36)`}>
              <rect x="20" y="2" width="24" height="12" rx="3" fill={pal.cap} />
              <path
                d="M16 14 H48 V26 L58 38 V98 C58 102 54 104 50 104 H14 C10 104 6 102 6 98 V38 L16 26 Z"
                fill={pal.body}
                fillOpacity="0.9"
                stroke={pal.stroke}
                strokeWidth="2.5"
              />
              <rect x="9" y="54" width="46" height="47" rx="4" fill={spice} fillOpacity="0.85" />
              <rect x="13" y="62" width="38" height="20" rx="3" fill="#1f2937" />
              <text x="32" y="75" textAnchor="middle" fill="#f8fafc" fontSize="6.5" fontWeight="700">
                {label}
              </text>
              <line x1="13" y1="40" x2="13" y2="94" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.8" />
            </g>
          ))}
        </svg>
      );

    case 'bird_feeder':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <path d="M20 26 Q140 12 290 30" stroke="#78350f" strokeWidth="10" strokeLinecap="round" fill="none" />
          <circle cx="90" cy="22" r="10" fill="#22c55e" />
          <circle cx="240" cy="24" r="12" fill="#16a34a" />
          <line x1="160" y1="22" x2="160" y2="48" stroke="#92400e" strokeWidth="3" />
          <rect x="132" y="48" width="56" height="80" rx="12" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <path d="M135 84 H185 V120 C185 124 182 126 178 126 H142 C138 126 135 124 135 120 Z" fill="#f59e0b" opacity="0.88" />
          <rect x="114" y="136" width="92" height="12" rx="6" fill="#92400e" />
          <rect x="148" y="126" width="24" height="12" rx="3" fill="#b45309" />
          <g transform="translate(190, 108)">
            <ellipse cx="14" cy="18" rx="13" ry="9" fill="#0ea5e9" />
            <circle cx="6" cy="11" r="7" fill="#0284c7" />
            <polygon points="-1,11 -8,14 -1,16" fill="#f59e0b" />
            <circle cx="4" cy="10" r="1.5" fill="#ffffff" />
          </g>
        </svg>
      );

    case 'bug_hotel':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <polygon points="160,22 96,70 224,70" fill="#78350f" />
          <rect x="106" y="70" width="108" height="86" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="3" />
          {[126, 150, 174, 194].map((cx) => (
            <circle key={cx} cx={cx} cy="96" r="9" fill="#fde68a" stroke="#78350f" strokeWidth="2" />
          ))}
          {[126, 150, 174, 194].map((cx) => (
            <circle key={cx} cx={cx} cy="130" r="9" fill="#d97706" stroke="#78350f" strokeWidth="2" />
          ))}
        </svg>
      );

    case 'wind_chime':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <line x1="160" y1="8" x2="160" y2="28" stroke="#78350f" strokeWidth="3" />
          <rect x="76" y="28" width="168" height="12" rx="6" fill="#92400e" />
          {[
            { x: 98, h: 64 },
            { x: 136, h: 78 },
            { x: 174, h: 70 },
            { x: 210, h: 58 },
          ].map(({ x, h }, idx) => (
            <g key={idx}>
              <line x1={x + 12} y1="40" x2={x + 12} y2="62" stroke="#64748b" strokeWidth="2" />
              <rect x={x} y="62" width="24" height={h} rx="6" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
              <circle cx={x + 12} cy={62 + h + 12} r="4" fill="#fbbf24" />
            </g>
          ))}
        </svg>
      );

    case 'watering_tool':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="22" rx="6" fill="#86efac" />
          <polygon points="186,106 244,106 236,144 194,144" fill="#b45309" />
          <path d="M215 106 V74" stroke="#15803d" strokeWidth="4" strokeLinecap="round" />
          <ellipse cx="202" cy="80" rx="14" ry="8" transform="rotate(-25 202 80)" fill="#22c55e" />
          <ellipse cx="228" cy="76" rx="14" ry="8" transform="rotate(25 228 76)" fill="#16a34a" />
          <g transform="translate(76, 36) rotate(28)">
            <rect x="0" y="12" width="66" height="38" rx="10" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
            <rect x="66" y="23" width="16" height="16" rx="3" fill={pal.cap} />
          </g>
          <circle cx="170" cy="86" r="4" fill="#38bdf8" />
          <circle cx="182" cy="96" r="3.5" fill="#0ea5e9" />
          <circle cx="164" cy="100" r="3" fill="#38bdf8" />
        </svg>
      );

    case 'coaster_tray':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="24" y="136" width="272" height="18" rx="6" fill="#d1fae5" />
          {/* Serving tray */}
          <rect x="56" y="100" width="208" height="36" rx="10" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="68" y="88" width="184" height="14" rx="5" fill={pal.highlight} stroke={pal.stroke} strokeWidth="2" />
          {/* Two crafted coasters */}
          <circle cx="118" cy="68" r="24" fill={pal.accent} stroke={pal.stroke} strokeWidth="2.5" />
          <circle cx="202" cy="68" r="24" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
          <circle cx="118" cy="68" r="10" fill="#ffffff" fillOpacity="0.6" />
          <circle cx="202" cy="68" r="10" fill="#ffffff" fillOpacity="0.6" />
        </svg>
      );

    case 'shelf_rack':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          {/* Two wall shelves / rack */}
          <rect x="54" y="64" width="212" height="12" rx="4" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
          <rect x="54" y="124" width="212" height="12" rx="4" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
          <rect x="86" y="76" width="12" height="22" rx="3" fill={pal.cap} />
          <rect x="222" y="76" width="12" height="22" rx="3" fill={pal.cap} />
          {/* Items arranged on shelf */}
          <rect x="92" y="34" width="28" height="30" rx="5" fill="#10b981" />
          <rect x="132" y="38" width="44" height="26" rx="4" fill="#ffffff" stroke={pal.stroke} strokeWidth="2" />
          <circle cx="212" cy="48" r="15" fill="#22c55e" />
        </svg>
      );

    case 'garden_edging':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="0" y="122" width="320" height="58" fill="#22c55e" />
          {[36, 78, 120, 162, 204, 246].map((x) => (
            <rect key={x} x={x} y="64" width="32" height="66" rx="5" fill={pal.body} stroke={pal.stroke} strokeWidth="2.5" />
          ))}
          <circle cx="96" cy="52" r="14" fill="#16a34a" />
          <circle cx="218" cy="48" r="16" fill="#10b981" />
        </svg>
      );

    case 'furniture':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="30" y="144" width="260" height="14" rx="5" fill="#d1fae5" />
          <rect x="82" y="54" width="156" height="20" rx="6" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="102" y="74" width="16" height="72" rx="3" fill={pal.cap} />
          <rect x="202" y="74" width="16" height="72" rx="3" fill={pal.cap} />
          <rect x="102" y="106" width="116" height="10" rx="3" fill={pal.accent} />
        </svg>
      );

    case 'fabric_craft':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="30" y="142" width="260" height="16" rx="6" fill="#d1fae5" />
          <path d="M124 54 C124 22 196 22 196 54" fill="none" stroke={pal.stroke} strokeWidth="8" strokeLinecap="round" />
          <path d="M98 54 H222 L230 144 H90 Z" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="128" y="80" width="64" height="44" rx="6" fill={pal.highlight} stroke={pal.stroke} strokeWidth="2" strokeDasharray="5 4" />
        </svg>
      );

    case 'organizer':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="32" y="138" width="256" height="16" rx="6" fill="#d1fae5" />
          <rect x="132" y="34" width="10" height="66" rx="3" fill="#f59e0b" transform="rotate(-10 132 34)" />
          <rect x="156" y="28" width="10" height="72" rx="3" fill="#0ea5e9" />
          <rect x="178" y="38" width="10" height="62" rx="3" fill="#10b981" transform="rotate(10 178 38)" />
          <rect x="116" y="74" width="88" height="66" rx="12" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="130" y="92" width="60" height="24" rx="4" fill="#ffffff" fillOpacity="0.82" />
        </svg>
      );

    case 'planter':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="28" y="138" width="264" height="16" rx="6" fill="#d1fae5" />
          <path d="M160 88 V46" stroke="#15803d" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="142" cy="62" rx="18" ry="10" transform="rotate(-24 142 62)" fill="#22c55e" />
          <ellipse cx="178" cy="56" rx="18" ry="10" transform="rotate(24 178 56)" fill="#16a34a" />
          <ellipse cx="160" cy="40" rx="12" ry="15" fill="#34d399" />
          <rect x="114" y="84" width="92" height="56" rx="12" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="114" y="102" width="92" height="16" fill={pal.accent} opacity="0.55" />
        </svg>
      );

    case 'lighting':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#fefce8" />
          <circle cx="160" cy="96" r="58" fill="#fef08a" opacity="0.65" />
          <rect x="122" y="54" width="76" height="86" rx="14" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <circle cx="146" cy="88" r="5" fill="#facc15" />
          <circle cx="172" cy="102" r="6" fill="#fbbf24" />
          <circle cx="154" cy="116" r="4.5" fill="#fef08a" />
          <rect x="134" y="42" width="52" height="12" rx="4" fill={pal.cap} />
        </svg>
      );

    case 'decor':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="28" y="138" width="264" height="16" rx="6" fill="#d1fae5" />
          <path d="M160 80 L142 36 M160 80 L160 28 M160 80 L178 38" stroke="#15803d" strokeWidth="3" strokeLinecap="round" />
          <circle cx="142" cy="34" r="7" fill="#34d399" />
          <circle cx="160" cy="26" r="8" fill="#10b981" />
          <circle cx="178" cy="36" r="7" fill="#6ee7b7" />
          <path d="M138 78 H182 L194 138 H126 Z" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
        </svg>
      );

    case 'recycling':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="30" y="138" width="260" height="16" rx="6" fill="#d1fae5" />
          <rect x="104" y="48" width="112" height="90" rx="12" fill="#059669" />
          <rect x="96" y="40" width="128" height="14" rx="6" fill="#047857" />
          <circle cx="160" cy="96" r="24" fill="#ffffff" />
          <path d="M150 96 L157 103 L172 87" fill="none" stroke="#059669" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'storage':
    case 'craft':
    default:
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" fill="#ecfdf5" />
          <rect x="28" y="138" width="264" height="16" rx="6" fill="#d1fae5" />
          <rect x="86" y="64" width="64" height="74" rx="10" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="170" y="54" width="64" height="84" rx="10" fill={pal.body} stroke={pal.stroke} strokeWidth="3" />
          <rect x="96" y="84" width="44" height="18" rx="4" fill="#ffffff" fillOpacity="0.85" />
          <rect x="180" y="78" width="44" height="18" rx="4" fill="#ffffff" fillOpacity="0.85" />
        </svg>
      );
  }
}

/**
 * Renders either the strictly matched studio photo or a product-accurate SVG end-product visual.
 */
export function IdeaProductVisual({ visual, title, className = 'h-44 w-full' }) {
  return (
    <div className={`overflow-hidden rounded-2xl border border-emerald-100 bg-emerald-50/40 ${className}`}>
      {visual?.type === 'photo' && visual?.src ? (
        <img
          src={visual.src}
          alt={title}
          loading="eager"
          className="h-full w-full object-cover"
        />
      ) : (
        <EndProductArtwork
          archetype={visual?.archetype || 'craft'}
          productKind={visual?.productKind || 'generic'}
        />
      )}
    </div>
  );
}

const STEP_VISUAL_CONFIG = {
  inspect: { Icon: ClipboardCheck, badge: 'Inspection & Assessment' },
  safety: { Icon: ShieldAlert, badge: 'Safety Preparation' },
  prep: { Icon: Sparkles, badge: 'Cleaning & Prep' },
  cut: { Icon: Scissors, badge: 'Shaping & Cutting' },
  drill: { Icon: Wrench, badge: 'Drilling & Piercing' },
  dig: { Icon: Sprout, badge: 'Ground & Garden Prep' },
  paint: { Icon: Paintbrush, badge: 'Decorating & Sealing' },
  assemble: { Icon: Hammer, badge: 'Assembly Stage' },
  finish: { Icon: CheckCircle2, badge: 'Finishing Touches' },
};

function CutToolArtwork({ productKind }) {
  if (productKind === 'wood') {
    return (
      <g transform="translate(178, 48) rotate(12)">
        <polygon points="10,16 96,22 96,36 10,34" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
        <rect x="-12" y="10" width="24" height="28" rx="5" fill="#047857" />
      </g>
    );
  }
  if (productKind === 'fabric' || productKind === 'plastic') {
    return (
      <g transform="translate(188, 60)">
        <line x1="-18" y1="14" x2="26" y2="22" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
        <line x1="-18" y1="22" x2="26" y2="14" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
        <circle cx="32" cy="11" r="7" fill="none" stroke="#059669" strokeWidth="3.5" />
        <circle cx="32" cy="26" r="7" fill="none" stroke="#059669" strokeWidth="3.5" />
      </g>
    );
  }
  // Glass cutter / utility knife
  return (
    <g transform="translate(198, 66)">
      <rect x="0" y="14" width="52" height="14" rx="5" fill="#047857" />
      <polygon points="0,17 -16,21 0,25" fill="#94a3b8" />
      <circle cx="-16" cy="21" r="3" fill="#475569" />
    </g>
  );
}

function ProductStepScene({ kind, productKind }) {
  switch (kind) {
    case 'prep':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#d1fae5" />
          <ProductSilhouette productKind={productKind} x={108} y={36} scale={1.02} />
          <g transform="translate(174, 52) rotate(-14)">
            <rect x="0" y="0" width="62" height="18" rx="7" fill="#047857" />
            {[8, 16, 24, 32, 40, 48, 54].map((bx) => (
              <line key={bx} x1={bx} y1="18" x2={bx - 2} y2="32" stroke="#facc15" strokeWidth="3" strokeLinecap="round" />
            ))}
          </g>
          <circle cx="84" cy="66" r="6" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="96" cy="48" r="4" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.5" />
          <circle cx="232" cy="108" r="5" fill="#bae6fd" stroke="#38bdf8" strokeWidth="1.5" />
          <path d="M70 96 L74 104 L82 108 L74 112 L70 120 L66 112 L58 108 L66 104 Z" fill="#10b981" />
        </svg>
      );

    case 'inspect':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#d1fae5" />
          <ProductSilhouette productKind={productKind} x={92} y={34} scale={1.02} />
          <rect x="52" y="122" width="150" height="13" rx="3" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
          {[66, 84, 102, 120, 138, 156, 174, 190].map((tx) => (
            <line key={tx} x1={tx} y1="122" x2={tx} y2="129" stroke="#713f12" strokeWidth="1.5" />
          ))}
          <circle cx="212" cy="70" r="24" fill="#ffffff" fillOpacity="0.9" stroke="#059669" strokeWidth="4.5" />
          <path d="M202 70 L209 77 L223 61" fill="none" stroke="#10b981" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="229" y1="87" x2="256" y2="114" stroke="#065f46" strokeWidth="7" strokeLinecap="round" />
        </svg>
      );

    case 'safety':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#fef3c7" fillOpacity="0.55" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#fde68a" />
          <ProductSilhouette productKind={productKind} x={54} y={38} scale={0.95} />
          <g transform="translate(154, 42)">
            <rect x="0" y="0" width="92" height="32" rx="12" fill="#ffffff" stroke="#059669" strokeWidth="3.5" />
            <rect x="9" y="7" width="30" height="18" rx="7" fill="#bfdbfe" />
            <rect x="53" y="7" width="30" height="18" rx="7" fill="#bfdbfe" />
          </g>
          <rect x="156" y="92" width="42" height="34" rx="9" fill="#059669" />
          <rect x="206" y="92" width="42" height="34" rx="9" fill="#047857" />
        </svg>
      );

    case 'cut':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#d1fae5" />
          <ProductSilhouette productKind={productKind} x={106} y={34} scale={1.02} />
          <line x1="94" y1="88" x2="210" y2="88" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="6 4" />
          <CutToolArtwork productKind={productKind} />
        </svg>
      );

    case 'drill':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#d1fae5" />
          <ProductSilhouette productKind={productKind} x={94} y={36} scale={1} />
          <circle cx="144" cy="94" r="4" fill="#0f172a" />
          <g transform="translate(178, 62)">
            <rect x="20" y="10" width="58" height="24" rx="7" fill="#059669" />
            <rect x="44" y="34" width="18" height="26" rx="4" fill="#064e3b" />
            <line x1="-18" y1="22" x2="20" y2="22" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );

    case 'dig':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="0" y="114" width="320" height="22" fill="#22c55e" />
          <rect x="0" y="132" width="320" height="48" fill="#78350f" />
          <ProductSilhouette productKind={productKind} x={100} y={40} scale={0.95} />
          <g transform="translate(214, 34) rotate(18)">
            <rect x="12" y="0" width="7" height="58" rx="3.5" fill="#92400e" />
            <path d="M3 58 H28 L22 88 C19 94 12 94 9 88 Z" fill="#64748b" />
          </g>
        </svg>
      );

    case 'paint':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#d1fae5" />
          <ProductSilhouette productKind={productKind} x={98} y={36} scale={1.02} />
          <rect x="112" y="88" width="46" height="14" rx="4" fill="#10b981" fillOpacity="0.45" />
          <g transform="translate(192, 46) rotate(26)">
            <rect x="8" y="0" width="9" height="44" rx="4" fill="#d97706" />
            <path d="M5 44 H20 L17 62 H8 Z" fill="#059669" />
          </g>
        </svg>
      );

    case 'finish':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="24" y="138" width="272" height="18" rx="6" fill="#a7f3d0" />
          <ProductSilhouette productKind={productKind} x={112} y={36} scale={1.02} />
          <circle cx="220" cy="64" r="18" fill="#059669" />
          <path d="M212 64 L218 70 L229 57" fill="none" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M74 52 L78 60 L86 64 L78 68 L74 76 L70 68 L62 64 L70 60 Z" fill="#10b981" />
        </svg>
      );

    case 'assemble':
    default:
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="138" width="280" height="18" rx="6" fill="#d1fae5" />
          <ProductSilhouette productKind={productKind} x={98} y={36} scale={1.02} />
          <path d="M196 58 L170 58 M178 51 L170 58 L178 65" fill="none" stroke="#059669" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          <rect x="204" y="42" width="42" height="30" rx="8" fill="#10b981" fillOpacity="0.25" stroke="#059669" strokeWidth="2.5" />
          <circle cx="225" cy="57" r="6" fill="#059669" />
        </svg>
      );
  }
}

/**
 * Product-aware step illustration card used on TutorialPage.
 */
export function ProductStepIllustration({
  step,
  objectName = '',
  material = '',
}) {
  const kind = getStepVisualKind(step);
  const productKind = detectProductKind(
    objectName,
    material,
    `${step?.title || ''} ${step?.instruction || ''}`
  );
  const cfg = STEP_VISUAL_CONFIG[kind] || STEP_VISUAL_CONFIG.assemble;
  const Icon = cfg.Icon;
  const productLabel = PRODUCT_LABELS[productKind] || PRODUCT_LABELS.generic;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
          <Icon className="h-3.5 w-3.5 text-emerald-600" />
          {productLabel} • {cfg.badge}
        </span>
        <span className="text-xs font-bold text-emerald-700">Step {step?.step_number}</span>
      </div>

      <div className="my-3 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="h-44 w-full">
          <ProductStepScene kind={kind} productKind={productKind} />
        </div>
      </div>

      <p className="rounded-xl bg-white/90 px-3.5 py-2.5 text-center text-xs font-medium leading-relaxed text-emerald-900">
        {step?.visual_caption || 'Illustrative guide diagram for this tutorial stage.'}
      </p>
    </div>
  );
}
