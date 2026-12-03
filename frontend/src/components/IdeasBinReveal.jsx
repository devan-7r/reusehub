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
  const [handsUp, setHandsUp] = useState(false);
  const [lidOpen, setLidOpen] = useState(false);
  const [binExit, setBinExit] = useState(false);

  const binRef = useRef(null);
  const cardRefs = useRef([]);

  // Reset to closed bin whenever a brand-new analysis is shown
  useEffect(() => {
    setPhase('closed');
    setHandsUp(false);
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

    // 1. First frame: place every card collapsed inside the bin mouth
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
    // 2. Immediately raise both hands up to the top of the bin
    const rafId1 = requestAnimationFrame(() => {
      setHandsUp(true);
    });

    // 3. Once hands reach the top, flip the lid open and release the idea cards
    const lidTimer = setTimeout(() => {
      setLidOpen(true);

      rafId2 = requestAnimationFrame(() => {
        cards.forEach((card, i) => {
          const delay = 90 + i * 85;
          card.style.transition = `transform 760ms cubic-bezier(0.22, 1, 0.36, 1) ${delay}ms, opacity 420ms ease ${delay}ms`;
          card.style.transform = 'translate3d(0px, 0px, 0) scale(1)';
          card.style.opacity = '1';
        });
      });
    }, 240);

    // 4. Slide the bin right and fade it away as cards finish emerging
    const exitTimer = setTimeout(() => {
      setBinExit(true);
    }, 660);

    // 5. Clean up inline styles and unmount the faded bin once settled
    const doneTimer = setTimeout(() => {
      cards.forEach((card) => {
        card.style.transition = '';
        card.style.transform = '';
        card.style.opacity = '';
        card.style.willChange = '';
      });
      setPhase('revealed');
    }, 1580);

    return () => {
      cancelAnimationFrame(rafId1);
      if (rafId2) cancelAnimationFrame(rafId2);
      clearTimeout(lidTimer);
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

              {/* Animated 3D Mascot Recycling Bin SVG (slightly larger 232x242, same position) */}
              <svg
                width="232"
                height="242"
                viewBox="0 0 210 220"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="relative drop-shadow-lg transition-transform duration-300 group-hover:scale-[1.03]"
              >
                <defs>
                  <linearGradient id="mascotBodyGrad" x1="45" y1="54" x2="165" y2="188" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#4ade5e" />
                    <stop offset="55%" stopColor="#22b94c" />
                    <stop offset="100%" stopColor="#138a36" />
                  </linearGradient>
                  <linearGradient id="mascotLidGrad" x1="36" y1="22" x2="174" y2="58" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#6ee77a" />
                    <stop offset="55%" stopColor="#2bc455" />
                    <stop offset="100%" stopColor="#15913a" />
                  </linearGradient>
                  <linearGradient id="mascotLimbGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#4ade5e" />
                    <stop offset="100%" stopColor="#148f38" />
                  </linearGradient>
                </defs>

                {/* Ground shadow */}
                <ellipse cx="105" cy="208" rx="64" ry="8" fill="#064e3b" fillOpacity="0.16" />

                {/* Mascot group with subtle idle breathing bob */}
                <g className={phase === 'closed' ? 'animate-bin-bob' : ''}>
                  {/* Chunky green feet */}
                  <ellipse cx="79" cy="196" rx="17" ry="10" fill="url(#mascotLimbGrad)" />
                  <rect x="69" y="180" width="20" height="16" rx="8" fill="#189c3f" />
                  <ellipse cx="131" cy="196" rx="17" ry="10" fill="url(#mascotLimbGrad)" />
                  <rect x="121" y="180" width="20" height="16" rx="8" fill="#189c3f" />

                  {/* Left Arm & Hand (shakes when closed; reaches up to bin lid on click) */}
                  <g
                    className={phase === 'closed' ? 'animate-bin-arm-left' : ''}
                    style={{
                      transformOrigin: '48px 124px',
                      transform: handsUp ? 'rotate(138deg)' : undefined,
                      transition: 'transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1)',
                    }}
                  >
                    <path
                      d="M48 124 C34 128 24 144 26 159"
                      stroke="url(#mascotLimbGrad)"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    {/* Rounded hand + thumb */}
                    <circle cx="27" cy="162" r="10" fill="#25bf50" />
                    <circle cx="34" cy="158" r="5" fill="#43d962" />
                  </g>

                  {/* Right Arm & Hand (shakes when closed; reaches up to bin lid on click) */}
                  <g
                    className={phase === 'closed' ? 'animate-bin-arm-right' : ''}
                    style={{
                      transformOrigin: '162px 124px',
                      transform: handsUp ? 'rotate(-138deg)' : undefined,
                      transition: 'transform 260ms cubic-bezier(0.34, 1.4, 0.64, 1)',
                    }}
                  >
                    <path
                      d="M162 124 C176 128 186 144 184 159"
                      stroke="url(#mascotLimbGrad)"
                      strokeWidth="14"
                      strokeLinecap="round"
                    />
                    <circle cx="183" cy="162" r="10" fill="#25bf50" />
                    <circle cx="176" cy="158" r="5" fill="#43d962" />
                  </g>

                  {/* Bin mouth interior (visible when lid lifts open) */}
                  <rect x="44" y="52" width="122" height="12" rx="6" fill="#064e3b" />

                  {/* Main 3D rounded mascot bin body */}
                  <path
                    d="M44 58 H166 L157 174 C156 183 149 189 140 189 H70 C61 189 54 183 53 174 Z"
                    fill="url(#mascotBodyGrad)"
                  />
                  {/* Soft glossy highlight on left edge */}
                  <path
                    d="M52 66 C53 66 56 66 58 66 L64 176 C60 176 58 174 57 170 Z"
                    fill="#ffffff"
                    fillOpacity="0.18"
                  />

                  {/* Expressive Eyebrows */}
                  <path
                    d={handsUp ? 'M71 71 Q82 65 92 71' : 'M71 74 Q82 69 92 74'}
                    stroke="#064e3b"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />
                  <path
                    d={handsUp ? 'M118 71 Q128 65 139 71' : 'M118 74 Q128 69 139 74'}
                    stroke="#064e3b"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                  />

                  {/* Realistic Moving & Blinking Eyes */}
                  <g
                    className={phase === 'closed' ? 'animate-bin-blink' : ''}
                    style={{ transformOrigin: '105px 92px' }}
                  >
                    {/* Eye whites */}
                    <ellipse cx="83" cy="92" rx="13" ry="15" fill="#ffffff" stroke="#065f46" strokeWidth="1.5" />
                    <ellipse cx="127" cy="92" rx="13" ry="15" fill="#ffffff" stroke="#065f46" strokeWidth="1.5" />

                    {/* Moving pupils + specular highlights */}
                    <g
                      className={phase === 'closed' ? 'animate-bin-eyes' : ''}
                      style={handsUp ? { transform: 'translate(0px, -3px)' } : undefined}
                    >
                      <circle cx="84" cy="93" r="8" fill="#0f172a" />
                      <circle cx="81" cy="89" r="3" fill="#ffffff" />
                      <circle cx="87" cy="96" r="1.4" fill="#ffffff" fillOpacity="0.8" />

                      <circle cx="126" cy="93" r="8" fill="#0f172a" />
                      <circle cx="123" cy="89" r="3" fill="#ffffff" />
                      <circle cx="129" cy="96" r="1.4" fill="#ffffff" fillOpacity="0.8" />
                    </g>
                  </g>

                  {/* Happy open mouth with pink tongue */}
                  <path
                    d="M89 113 Q105 117 121 113 C120 125 113 130 105 130 C97 130 90 125 89 113 Z"
                    fill="#1e1b18"
                  />
                  <path
                    d="M96 124 Q105 120 114 124 C112 128 109 130 105 130 C101 130 98 128 96 124 Z"
                    fill="#fb7185"
                  />

                  {/* Crisp Symmetric White 3-Arrow Recycling Emblem */}
                  <g transform="translate(105, 158)" fill="#f8fafc">
                    <path d="M-4 -15 H4 L10 -5 L13.5 -7 L11 2.5 L1.5 0 L5 -2 L1 -9 H-4 Z" />
                    <path
                      d="M-4 -15 H4 L10 -5 L13.5 -7 L11 2.5 L1.5 0 L5 -2 L1 -9 H-4 Z"
                      transform="rotate(120)"
                    />
                    <path
                      d="M-4 -15 H4 L10 -5 L13.5 -7 L11 2.5 L1.5 0 L5 -2 L1 -9 H-4 Z"
                      transform="rotate(240)"
                    />
                  </g>

                  {/* Hinged 3D Lid (rotates open from left hinge when hands reach the top) */}
                  <g
                    style={{
                      transformOrigin: '36px 50px',
                      transform: lidOpen
                        ? 'rotate(-54deg) translateY(-10px)'
                        : 'rotate(0deg)',
                      transition: 'transform 340ms cubic-bezier(0.34, 1.56, 0.64, 1)',
                    }}
                  >
                    {/* Lid dome */}
                    <path
                      d="M40 44 C40 28 52 22 68 22 H142 C158 22 170 28 170 44 Z"
                      fill="url(#mascotLidGrad)"
                    />
                    {/* Raised top handle bar */}
                    <rect x="82" y="25" width="46" height="9" rx="4.5" fill="#4ade80" stroke="#15803d" strokeWidth="1.5" />
                    {/* Thick rounded lid lip */}
                    <rect x="30" y="42" width="150" height="15" rx="7.5" fill="url(#mascotLidGrad)" />
                    <rect x="38" y="45" width="134" height="4" rx="2" fill="#ffffff" fillOpacity="0.28" />
                  </g>
                </g>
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
