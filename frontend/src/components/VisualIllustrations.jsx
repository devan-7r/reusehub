import {
  Armchair,
  Bird,
  Box,
  CheckCircle2,
  ClipboardCheck,
  Hammer,
  Lamp,
  Leaf,
  Paintbrush,
  Recycle,
  Scissors,
  ShieldAlert,
  Sparkles,
  Sprout,
  Wrench,
} from 'lucide-react';

/**
 * Clean sustainability hero illustration in green and white.
 */
export function HeroSustainabilityIllustration() {
  return (
    <div className="relative mx-auto w-full max-w-lg animate-float-slow">
      <div className="rounded-3xl border border-emerald-100 bg-white p-6 shadow-soft sm:p-8">
        <svg
          viewBox="0 0 460 360"
          className="h-auto w-full"
          role="img"
          aria-label="Circular sustainability illustration showing discarded items transforming into plants, organizers, and home decor"
        >
          <defs>
            <linearGradient id="ecoCardGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="100%" stopColor="#d1fae5" />
            </linearGradient>
            <linearGradient id="leafGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#10b981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>

          {/* Soft backdrop */}
          <rect x="12" y="12" width="436" height="336" rx="28" fill="url(#ecoCardGrad)" />

          {/* Circular loop ring */}
          <circle
            cx="230"
            cy="178"
            r="116"
            fill="none"
            stroke="#059669"
            strokeWidth="3"
            strokeDasharray="10 8"
            opacity="0.45"
          />
          <circle cx="230" cy="178" r="82" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />

          {/* Center plant in upcycled bottle */}
          <rect x="206" y="168" width="48" height="58" rx="12" fill="#d1fae5" stroke="#059669" strokeWidth="2.5" />
          <rect x="206" y="182" width="48" height="10" fill="#6ee7b7" opacity="0.7" />
          <path d="M230 168 L230 132" stroke="#047857" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M230 150 C212 146 204 132 214 120 C226 122 232 136 230 150 Z" fill="url(#leafGrad)" />
          <path d="M230 142 C248 138 256 122 246 112 C234 114 228 128 230 142 Z" fill="#34d399" />

          {/* Top-left node: Discarded bottle */}
          <g transform="translate(46, 48)">
            <rect x="0" y="0" width="96" height="72" rx="16" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />
            <rect x="38" y="14" width="20" height="8" rx="3" fill="#059669" />
            <rect x="32" y="22" width="32" height="36" rx="8" fill="#ecfdf5" stroke="#059669" strokeWidth="2" />
            <line x1="38" y1="34" x2="58" y2="34" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
            <line x1="38" y1="42" x2="54" y2="42" stroke="#10b981" strokeWidth="2" strokeLinecap="round" />
          </g>

          {/* Top-right node: AI Vision scan */}
          <g transform="translate(318, 48)">
            <rect x="0" y="0" width="96" height="72" rx="16" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />
            <path d="M26 24 L26 18 L34 18 M62 18 L70 18 L70 24 M26 48 L26 54 L34 54 M62 54 L70 54 L70 48" fill="none" stroke="#059669" strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="48" cy="36" r="11" fill="#d1fae5" stroke="#047857" strokeWidth="2" />
            <circle cx="48" cy="36" r="4" fill="#059669" />
          </g>

          {/* Bottom-left node: DIY craft */}
          <g transform="translate(46, 238)">
            <rect x="0" y="0" width="96" height="72" rx="16" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />
            <rect x="26" y="24" width="44" height="28" rx="6" fill="#d1fae5" stroke="#059669" strokeWidth="2" />
            <path d="M36 24 L36 16 L60 16 L60 24" fill="none" stroke="#047857" strokeWidth="2" />
            <circle cx="48" cy="38" r="5" fill="#059669" />
          </g>

          {/* Bottom-right node: Zero waste leaf */}
          <g transform="translate(318, 238)">
            <rect x="0" y="0" width="96" height="72" rx="16" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2" />
            <circle cx="48" cy="36" r="18" fill="#ecfdf5" stroke="#10b981" strokeWidth="2" />
            <path d="M40 37 L46 43 L58 29" fill="none" stroke="#047857" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </svg>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-4 w-4 text-emerald-600" />
            AI Object + Condition Analysis
          </span>
          <span className="inline-flex items-center gap-1.5 text-emerald-700">
            <Recycle className="h-4 w-4" />
            5 Tailored DIY Ideas
          </span>
        </div>
      </div>
    </div>
  );
}

const IDEA_VISUAL_CONFIG = {
  planter: {
    Icon: Sprout,
    label: 'Eco Planter Concept',
    bg: 'from-emerald-50 to-emerald-100/80',
  },
  organizer: {
    Icon: Box,
    label: 'Desk & Home Organizer',
    bg: 'from-emerald-50 to-teal-50',
  },
  lighting: {
    Icon: Lamp,
    label: 'Ambient Lighting Design',
    bg: 'from-emerald-50 to-lime-50',
  },
  decor: {
    Icon: Sparkles,
    label: 'Upcycled Home Decor',
    bg: 'from-emerald-50 to-emerald-100/60',
  },
  feeder: {
    Icon: Bird,
    label: 'Garden & Wildlife Craft',
    bg: 'from-teal-50 to-emerald-100/70',
  },
  storage: {
    Icon: Box,
    label: 'Smart Storage Solution',
    bg: 'from-emerald-50 to-emerald-100/70',
  },
  craft: {
    Icon: Paintbrush,
    label: 'Creative DIY Craft',
    bg: 'from-emerald-50 to-green-100/70',
  },
  recycling: {
    Icon: Recycle,
    label: 'Safe Recycling Pathway',
    bg: 'from-emerald-50 to-emerald-100/90',
  },
  furniture: {
    Icon: Armchair,
    label: 'Functional Upcycle',
    bg: 'from-emerald-50 to-teal-100/60',
  },
  garden: {
    Icon: Leaf,
    label: 'Garden Utility Project',
    bg: 'from-green-50 to-emerald-100/70',
  },
};

/**
 * Clean, honest illustrative preview for a reuse suggestion card.
 * Never displays misleading stock photos claiming to be the user's exact object.
 */
export function ReuseIdeaIllustration({ category = 'craft', title, compact = false }) {
  const cfg = IDEA_VISUAL_CONFIG[category] || IDEA_VISUAL_CONFIG.craft;
  const Icon = cfg.Icon;

  return (
    <div
      className={`relative flex w-full flex-col items-center justify-center overflow-hidden rounded-2xl border border-emerald-100 bg-gradient-to-br ${cfg.bg} ${
        compact ? 'h-36 p-4' : 'h-48 p-6'
      }`}
    >
      <div className="bg-eco-grid absolute inset-0 opacity-60" />
      <div className="relative flex flex-col items-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-emerald-200 bg-white text-emerald-600 shadow-sm">
          <Icon className="h-7 w-7" />
        </div>
        <span className="mt-2.5 rounded-full bg-white/90 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emerald-800 shadow-sm">
          {cfg.label}
        </span>
        {!compact && title && (
          <p className="mt-2 max-w-xs line-clamp-1 text-xs font-medium text-emerald-900/70">
            Concept Preview: {title}
          </p>
        )}
      </div>
    </div>
  );
}

const STEP_VISUAL_CONFIG = {
  inspect: { Icon: ClipboardCheck, badge: 'Inspection & Assessment' },
  safety: { Icon: ShieldAlert, badge: 'Safety Preparation' },
  prep: { Icon: Sparkles, badge: 'Cleaning & Prep' },
  cut: { Icon: Scissors, badge: 'Shaping & Cutting' },
  drill: { Icon: Wrench, badge: 'Drilling & Fastening' },
  dig: { Icon: Sprout, badge: 'Ground & Garden Prep' },
  paint: { Icon: Paintbrush, badge: 'Painting & Sealing' },
  assemble: { Icon: Hammer, badge: 'Assembly Stage' },
  finish: { Icon: CheckCircle2, badge: 'Finishing Touches' },
};

function StepSceneArtwork({ kind }) {
  switch (kind) {
    case 'prep':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="132" width="280" height="22" rx="6" fill="#d1fae5" />
          {/* Workpiece being scrubbed */}
          <rect x="64" y="96" width="160" height="36" rx="8" fill="#a16207" />
          <rect x="64" y="96" width="160" height="10" rx="4" fill="#ca8a04" opacity="0.55" />
          <line x1="84" y1="115" x2="200" y2="115" stroke="#713f12" strokeWidth="2" strokeDasharray="8 6" />
          {/* Stiff-bristled scrub brush */}
          <g transform="translate(118, 42) rotate(-10)">
            <rect x="0" y="0" width="84" height="22" rx="8" fill="#047857" />
            <rect x="10" y="5" width="64" height="6" rx="3" fill="#34d399" opacity="0.5" />
            {[8, 16, 24, 32, 40, 48, 56, 64, 72].map((bx) => (
              <line key={bx} x1={bx} y1="22" x2={bx - 2} y2="42" stroke="#eab308" strokeWidth="3.5" strokeLinecap="round" />
            ))}
          </g>
          {/* Water droplets & clean sparkles */}
          <circle cx="88" cy="72" r="4" fill="#38bdf8" />
          <circle cx="222" cy="64" r="3.5" fill="#38bdf8" />
          <path d="M250 48 L254 58 L264 62 L254 66 L250 76 L246 66 L236 62 L246 58 Z" fill="#10b981" />
          <path d="M54 56 L56 62 L62 64 L56 66 L54 72 L52 66 L46 64 L52 62 Z" fill="#059669" />
        </svg>
      );
    case 'inspect':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="24" y="132" width="272" height="20" rx="6" fill="#d1fae5" />
          {/* Item on bench */}
          <rect x="60" y="76" width="136" height="56" rx="10" fill="#b45309" opacity="0.85" />
          <rect x="74" y="88" width="108" height="32" rx="6" fill="#fef3c7" opacity="0.3" />
          {/* Yellow measuring tape */}
          <rect x="52" y="114" width="160" height="14" rx="3" fill="#facc15" stroke="#ca8a04" strokeWidth="1.5" />
          {[64, 80, 96, 112, 128, 144, 160, 176, 192].map((tx) => (
            <line key={tx} x1={tx} y1="114" x2={tx} y2="122" stroke="#713f12" strokeWidth="1.5" />
          ))}
          {/* Magnifying glass */}
          <circle cx="192" cy="74" r="28" fill="#ffffff" fillOpacity="0.85" stroke="#059669" strokeWidth="5" />
          <path d="M181 74 L189 82 L205 64" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <line x1="212" y1="94" x2="244" y2="126" stroke="#065f46" strokeWidth="8" strokeLinecap="round" />
        </svg>
      );
    case 'safety':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#fef3c7" fillOpacity="0.55" />
          <rect x="24" y="136" width="272" height="18" rx="6" fill="#fde68a" />
          {/* Safety goggles */}
          <g transform="translate(52, 46)">
            <rect x="0" y="0" width="96" height="36" rx="14" fill="#ffffff" stroke="#059669" strokeWidth="4" />
            <rect x="10" y="8" width="32" height="20" rx="8" fill="#bfdbfe" />
            <rect x="54" y="8" width="32" height="20" rx="8" fill="#bfdbfe" />
            <path d="M42 18 H54" stroke="#059669" strokeWidth="4" />
          </g>
          {/* Protective mask */}
          <g transform="translate(174, 42)">
            <path d="M12 12 C34 2 62 2 84 12 L80 46 C60 56 36 56 16 46 Z" fill="#ffffff" stroke="#047857" strokeWidth="3.5" />
            <line x1="26" y1="22" x2="70" y2="22" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" />
            <line x1="28" y1="33" x2="68" y2="33" stroke="#a7f3d0" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Work gloves */}
          <rect x="86" y="96" width="54" height="38" rx="10" fill="#059669" />
          <rect x="158" y="96" width="54" height="38" rx="10" fill="#047857" />
          <circle cx="268" cy="108" r="18" fill="#d97706" />
          <path d="M268 99 V111 M268 116 V118" stroke="#ffffff" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'cut':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="132" width="280" height="22" rx="6" fill="#d1fae5" />
          {/* Two separated material pieces */}
          <rect x="52" y="94" width="96" height="38" rx="6" fill="#d97706" />
          <rect x="172" y="94" width="72" height="38" rx="6" fill="#b45309" />
          {/* Cut guideline */}
          <line x1="160" y1="54" x2="160" y2="140" stroke="#059669" strokeWidth="2.5" strokeDasharray="6 5" />
          {/* Hand saw / blade */}
          <g transform="translate(132, 34) rotate(12)">
            <polygon points="10,20 118,28 118,46 10,44" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
            <rect x="-14" y="14" width="28" height="34" rx="6" fill="#047857" />
            <rect x="-6" y="22" width="10" height="18" rx="3" fill="#ecfdf5" />
          </g>
        </svg>
      );
    case 'drill':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="134" width="280" height="20" rx="6" fill="#d1fae5" />
          {/* Clamped wood block */}
          <rect x="66" y="102" width="188" height="32" rx="6" fill="#b45309" />
          <circle cx="110" cy="118" r="4" fill="#1e293b" />
          <circle cx="164" cy="118" r="4" fill="#1e293b" />
          <circle cx="218" cy="118" r="4" fill="#1e293b" />
          {/* Cordless drill */}
          <g transform="translate(128, 30)">
            <rect x="12" y="10" width="66" height="28" rx="8" fill="#059669" />
            <rect x="28" y="38" width="20" height="32" rx="5" fill="#064e3b" />
            <rect x="18" y="64" width="40" height="12" rx="4" fill="#1f2937" />
            <rect x="78" y="16" width="14" height="16" rx="2" fill="#475569" />
            <line x1="92" y1="24" x2="118" y2="24" stroke="#64748b" strokeWidth="4" strokeLinecap="round" />
          </g>
        </svg>
      );
    case 'dig':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          {/* Grass & soil trench */}
          <rect x="0" y="112" width="320" height="24" fill="#22c55e" />
          <rect x="0" y="132" width="320" height="48" rx="8" fill="#78350f" />
          <path d="M84 112 H236 L224 148 H96 Z" fill="#451a03" />
          {/* Edging pieces placed in trench */}
          {[108, 134, 160, 186].map((ex) => (
            <rect key={ex} x={ex} y="88" width="20" height="52" rx="4" fill="#b45309" stroke="#78350f" strokeWidth="1.5" />
          ))}
          {/* Garden shovel */}
          <g transform="translate(226, 28) rotate(22)">
            <rect x="14" y="0" width="8" height="62" rx="4" fill="#92400e" />
            <rect x="6" y="-4" width="24" height="8" rx="4" fill="#047857" />
            <path d="M4 62 H32 L26 96 C23 102 13 102 10 96 Z" fill="#64748b" />
          </g>
        </svg>
      );
    case 'paint':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="134" width="280" height="20" rx="6" fill="#d1fae5" />
          {/* Painted craft piece */}
          <rect x="74" y="76" width="124" height="58" rx="10" fill="#ffffff" stroke="#a7f3d0" strokeWidth="2.5" />
          <path d="M76 102 C110 88 156 114 196 98 V132 H76 Z" fill="#10b981" opacity="0.85" />
          {/* Paint pot */}
          <rect x="220" y="88" width="52" height="46" rx="6" fill="#047857" />
          <ellipse cx="246" cy="88" rx="26" ry="7" fill="#34d399" />
          {/* Paintbrush */}
          <g transform="translate(154, 34) rotate(28)">
            <rect x="8" y="0" width="10" height="48" rx="5" fill="#d97706" />
            <rect x="6" y="46" width="14" height="10" fill="#94a3b8" />
            <path d="M5 56 H21 L18 76 H8 Z" fill="#059669" />
          </g>
        </svg>
      );
    case 'finish':
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="30" y="134" width="260" height="18" rx="6" fill="#a7f3d0" />
          {/* Finished gleaming piece */}
          <rect x="108" y="62" width="104" height="72" rx="14" fill="#059669" />
          <rect x="120" y="74" width="80" height="48" rx="10" fill="#ffffff" />
          <path d="M142 99 L154 111 L180 83" fill="none" stroke="#059669" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Sparkle rays */}
          <path d="M74 44 L78 54 L88 58 L78 62 L74 72 L70 62 L60 58 L70 54 Z" fill="#10b981" />
          <path d="M246 40 L250 50 L260 54 L250 58 L246 68 L242 58 L232 54 L242 50 Z" fill="#34d399" />
        </svg>
      );
    case 'assemble':
    default:
      return (
        <svg viewBox="0 0 320 180" className="h-full w-full" aria-hidden="true">
          <rect width="320" height="180" rx="16" fill="#ecfdf5" />
          <rect x="20" y="134" width="280" height="20" rx="6" fill="#d1fae5" />
          {/* Interlocking pieces */}
          <rect x="64" y="88" width="82" height="46" rx="8" fill="#059669" />
          <rect x="156" y="88" width="82" height="46" rx="8" fill="#047857" />
          {/* Joining connector + arrow */}
          <rect x="136" y="104" width="30" height="14" rx="4" fill="#fbbf24" />
          <path d="M142 56 H178 M170 48 L178 56 L170 64" fill="none" stroke="#059669" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          {/* Mallet */}
          <g transform="translate(226, 40) rotate(20)">
            <rect x="12" y="20" width="8" height="46" rx="4" fill="#b45309" />
            <rect x="0" y="0" width="32" height="22" rx="5" fill="#1f2937" />
          </g>
        </svg>
      );
  }
}

/**
 * Clean illustrative stage card for DIY tutorial steps with explicit visual scene + caption.
 */
export function StepIllustration({ visualType = 'assemble', caption, stepNumber }) {
  const cfg = STEP_VISUAL_CONFIG[visualType] || STEP_VISUAL_CONFIG.assemble;
  const Icon = cfg.Icon;

  return (
    <div className="flex h-full flex-col justify-between rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-bold text-emerald-800 shadow-sm">
          <Icon className="h-3.5 w-3.5 text-emerald-600" />
          {cfg.badge}
        </span>
        <span className="text-xs font-bold text-emerald-700">Step {stepNumber}</span>
      </div>

      <div className="my-3 overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
        <div className="h-44 w-full">
          <StepSceneArtwork kind={visualType} />
        </div>
      </div>

      <p className="rounded-xl bg-white/90 px-3.5 py-2.5 text-center text-xs font-medium leading-relaxed text-emerald-900">
        {caption || 'Illustrative guide diagram for this tutorial stage.'}
      </p>
    </div>
  );
}
