import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Sparkles } from 'lucide-react';

/**
 * Interactive Trash Bin reveal:
 * 1. Displays one large closed trash bin below the heading.
 * 2. When opened (clicked), the lid swings open, all 5 idea cards emerge
 *    from inside the bin into their respective grid slots (FLIP animation),
 *    and the bin slides to the right and fades away.
 */
export default function IdeasBinReveal({ revealKey, items, renderCard }) {
  const [phase, setPhase] = useState('closed'); // 'closed' | 'opening' | 'revealed'
  const [lidOpen, setLidOpen] = useState(false);
  const [binExit, setBinExit] = useState(false);

  const binRef = useRef(null);
  const cardRefs = useRef([]);

  // Reset to closed bin whenever a brand-new analysis is shown
  useEffect(() => {
    setPhase('closed');
    setLidOpen(false);
    setBinExit(false);
  }, [revealKey]);

  const handleOpenBin = () => {
    if (phase !== 'closed') return;
    setPhase('opening');
  };

  useLayoutEffect(() => {
    if (phase !== 'opening') return;

    const binEl = binRef.current;
    const cards = cardRefs.current.slice(0, items.length).filter(Boolean);
    if (!binEl || cards.length === 0) {
      setPhase('revealed');
      return;
    }

    const binRect = binEl.getBoundingClientRect();
    const binOriginX = binRect.left + binRect.width / 2;
    const binOriginY = binRect.top + binRect.height * 0.34;

    // 1. First frame: place every card collapsed inside the open bin mouth
    cards.forEach((card) => {
      const cardRect = card.getBoundingClientRect();
      const cardCenterX = cardRect.left + cardRect.width / 2;
      const cardCenterY = cardRect.top + cardRect.height / 2;
      const dx = binOriginX - cardCenterX;
      const dy = binOriginY - cardCenterY;

      card.style.transition = 'none';
      card.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(0.14)`;
      card.style.opacity = '0';
      card.style.willChange = 'transform, opacity';
    });

    // Force layout flush so the initial transform commits before animating
    void cards[0].offsetWidth;

    let rafId2 = null;
    const rafId1 = requestAnimationFrame(() => {
      // Open the lid first as cards start emerging
      setLidOpen(true);

      rafId2 = requestAnimationFrame(() => {
        cards.forEach((card, i) => {
          const delay = 90 + i * 85;
          card.style.transition = `transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity 420ms ease ${delay}ms`;
          card.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
          card.style.opacity = '1';
        });
      });
    });

    // Slide the bin right and fade it away as cards finish emerging
    const exitTimer = setTimeout(() => {
      setBinExit(true);
    }, 420);

    // Clean up inline styles and unmount the faded bin once settled
    const doneTimer = setTimeout(() => {
      cards.forEach((card) => {
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
        card.style.willChange = '';
      });
      setPhase('revealed');
    }, 1350);

    return () => {
      cancelAnimationFrame(rafId1);
      if (rafId2) cancelAnimationFrame(rafId2);
      clearTimeout(exitTimer);
      clearTimeout(doneTimer);
    };
  }, [phase, items.length]);

  const showBin = phase === 'closed' || phase === 'opening';
  const showCards = phase === 'opening' || phase === 'revealed';

  return (
    <div className={`relative mt-6 ${phase === 'closed' ? 'min-h-[320px]' : ''}`}>
      {/* Interactive Big Trash Bin */}
      {showBin && (
        <div
          className={
            phase === 'closed'
              ? 'flex flex-col items-center justify-center py-6'
              : 'pointer-events-none absolute left-1/2 top-6 z-20 flex -translate-x-1/2 flex-col items-center'
          }
        >
          <div
            ref={binRef}
            style={{
              transform: binExit
                ? 'translate3d(340px, 0, 0) scale(0.86)'
                : 'translate3d(0, 0, 0) scale(1)',
              opacity: binExit ? 0 : 1,
              transition:
                'transform 680ms cubic-bezier(0.4, 0, 0.2, 1), opacity 520ms ease',
              willChange: 'transform, opacity',
            }}
          >
            <button
              type="button"
              onClick={handleOpenBin}
              disabled={phase !== 'closed'}
              aria-label="Open reuse trash bin to reveal 5 tailored reuse ideas"
              className={`group relative flex flex-col items-center rounded-3xl p-4 focus:outline-none focus-visible:ring-4 focus-visible:ring-emerald-300 ${
                phase === 'closed' ? 'cursor-pointer' : 'cursor-default'
              }`}
            >
              {/* Soft eco glow behind bin */}
              <div className="absolute inset-6 rounded-full bg-emerald-200/45 blur-2xl transition-opacity duration-300 group-hover:bg-emerald-300/55" />

              {/* Big Trash Bin SVG */}
              <svg
                width="210"
                height="220"
                viewBox="0 0 210 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative drop-shadow-lg transition-transform duration-300 group-hover:scale-[1.03]"
              >
                {/* Ground shadow */}
                <ellipse cx="105" cy="206" rx="72" ry="9" fill="#064e3b" fillOpacity="0.14" />

                {/* Hinged Lid (rotates open from left hinge at x=36, y=54) */}
                <g
                  style={{
                    transformOrigin: '36px 54px',
                    transform: lidOpen
                      ? 'rotate(-52deg) translateY(-10px)'
                      : 'rotate(0deg)',
                    transition: 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                  }}
                >
                  {/* Top handle */}
                  <path
                    d="M84 36 V26 C84 21.5 87.5 18 92 18 H118 C122.5 18 126 21.5 126 26 V36"
                    stroke="#065f46"
                    strokeWidth="6"
                    strokeLinecap="round"
                    fill="none"
                  />
                  {/* Lid dome */}
                  <path
                    d="M36 50 C36 39 46 34 60 34 H150 C164 34 174 39 174 50 Z"
                    fill="#047857"
                  />
                  {/* Lid rim */}
                  <rect x="28" y="48" width="154" height="14" rx="7" fill="#065f46" />
                  <rect x="34" y="51" width="142" height="4" rx="2" fill="#10b981" fillOpacity="0.35" />
                </g>

                {/* Bin mouth rim (visible when lid opens) */}
                <rect x="38" y="58" width="134" height="10" rx="4" fill="#022c22" />

                {/* Bin main body */}
                <path
                  d="M42 66 H168 L156 192 C155 198 150 202 144 202 H66 C60 202 55 198 54 192 L42 66 Z"
                  fill="#059669"
                />
                {/* Subtle left highlight & right shading */}
                <path
                  d="M42 66 H66 L72 202 H66 C60 202 55 198 54 192 L42 66 Z"
                  fill="#10b981"
                  fillOpacity="0.4"
                />
                <path
                  d="M144 66 H168 L156 192 C155 198 150 202 144 202 H138 L144 66 Z"
                  fill="#064e3b"
                  fillOpacity="0.22"
                />

                {/* Vertical ribs */}
                <rect x="66" y="84" width="7" height="96" rx="3.5" fill="#064e3b" fillOpacity="0.24" />
                <rect x="137" y="84" width="7" height="96" rx="3.5" fill="#064e3b" fillOpacity="0.24" />

                {/* Center Eco badge */}
                <circle cx="105" cy="130" r="24" fill="#ecfdf5" fillOpacity="0.95" />
                <path
                  d="M100 118 L106 113 L111 119 M114 126 L118 134 L110 135 M95 135 L91 127 L99 125"
                  stroke="#059669"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M96 135 H114"
                  stroke="#047857"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Bottom wheels */}
                <circle cx="58" cy="202" r="9" fill="#1f2937" />
                <circle cx="58" cy="202" r="3.5" fill="#9ca3af" />
                <circle cx="152" cy="202" r="9" fill="#1f2937" />
                <circle cx="152" cy="202" r="3.5" fill="#9ca3af" />
              </svg>

              {phase === 'closed' && (
                <div className="relative mt-2 flex flex-col items-center gap-1">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-600 px-5 py-2 text-xs font-extrabold uppercase tracking-wider text-white shadow-card transition group-hover:bg-emerald-700">
                    <Sparkles className="h-3.5 w-3.5" />
                    Click to Open Bin
                  </span>
                  <span className="text-xs font-medium text-emerald-900/70">
                    5 tailored reuse ideas are inside
                  </span>
                </div>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 5 Idea Cards Grid */}
      {showCards && (
        <div className="relative z-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {items.map((item, index) => (
            <div
              key={item.id || index}
              ref={(el) => {
                cardRefs.current[index] = el;
              }}
              className="flex"
            >
              {renderCard(item, index)}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
