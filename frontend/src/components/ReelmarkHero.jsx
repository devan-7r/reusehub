import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const HERO_CARDS = [
  { src: '/ideas/planter.jpg', label: 'Self-Watering Planter' },
  { src: '/ideas/lighting.jpg', label: 'Glass Jar Lantern' },
  { src: '/ideas/organizer.jpg', label: 'Desk Organizer' },
  { src: '/ideas/decor.jpg', label: 'Upcycled Wall Decor' },
  { src: '/ideas/feeder.jpg', label: 'Garden Bird Feeder' },
  { src: '/ideas/craft.jpg', label: 'Creative Craft Kit' },
  { src: '/ideas/storage.jpg', label: 'Modular Storage' },
  { src: '/ideas/furniture.jpg', label: 'Pallet Side Table' },
  { src: '/ideas/garden.jpg', label: 'Vertical Herb Tower' },
  { src: '/ideas/recycling.jpg', label: 'Eco Sorting Station' },
  { src: '/ideas/planter.jpg', label: 'Herb Planter' },
  { src: '/ideas/lighting.jpg', label: 'Ambient Bottle Lamp' },
  { src: '/ideas/organizer.jpg', label: 'Studio Caddy' },
  { src: '/ideas/decor.jpg', label: 'Botanical Frame' },
];

const CARD_COUNT = HERO_CARDS.length;
const PITCH_U = 196;
const TOTAL_TRACK_U = CARD_COUNT * PITCH_U;
const AUTO_SPEED_U = 50; // units per second right -> left

function roundedQuadPath(w, yTL, yTR, yBR, yBL, r) {
  const pts = [
    { x: 0, y: yTL },
    { x: w, y: yTR },
    { x: w, y: yBR },
    { x: 0, y: yBL },
  ];

  const corners = pts.map((p, i) => {
    const prev = pts[(i + 3) % 4];
    const next = pts[(i + 1) % 4];

    const v1x = prev.x - p.x;
    const v1y = prev.y - p.y;
    const len1 = Math.hypot(v1x, v1y) || 1;

    const v2x = next.x - p.x;
    const v2y = next.y - p.y;
    const len2 = Math.hypot(v2x, v2y) || 1;

    const rr = Math.min(r, len1 * 0.4, len2 * 0.4);
    return {
      sx: p.x + (v1x / len1) * rr,
      sy: p.y + (v1y / len1) * rr,
      cx: p.x,
      cy: p.y,
      ex: p.x + (v2x / len2) * rr,
      ey: p.y + (v2y / len2) * rr,
    };
  });

  let d = `M ${corners[0].sx.toFixed(1)} ${corners[0].sy.toFixed(1)}`;
  for (let i = 0; i < 4; i++) {
    const c = corners[i];
    if (i > 0) d += ` L ${c.sx.toFixed(1)} ${c.sy.toFixed(1)}`;
    d += ` Q ${c.cx.toFixed(1)} ${c.cy.toFixed(1)} ${c.ex.toFixed(1)} ${c.ey.toFixed(1)}`;
  }
  return d + ' Z';
}

export default function ReelmarkHero({ backgroundMode = false }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  const frameRef = useRef(null);
  const trackRef = useRef(null);
  const cardRefs = useRef([]);
  const mobileTrackRef = useRef(null);
  const mobileCardRefs = useRef([]);

  const [isDragging, setIsDragging] = useState(false);

  const stateRef = useRef({
    offset: 0,
    velocity: 0,
    dragging: false,
    lastX: 0,
    dragDist: 0,
    lastTime: 0,
    u: 1,
    mobileU: 1,
  });

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const computeUnits = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Fit cleanly below the 64px sticky navbar
      const desktopU = Math.min(vw / 1440, Math.max(vh - 64, 520) / 1080);
      stateRef.current.u = desktopU;
      stateRef.current.mobileU = vw / 640;

      if (frameRef.current) {
        frameRef.current.style.setProperty('--u', `${desktopU}px`);
      }
    };

    computeUnits();
    window.addEventListener('resize', computeUnits);

    let rafId = null;

    const layoutCards = (refs, u, centerX, centerY, isMobile) => {
      const { offset } = stateRef.current;
      const vw = window.innerWidth;
      const radiusU = isMobile ? 330 : Math.max(706, (vw * 0.5) / Math.max(u, 0.2));

      for (let i = 0; i < CARD_COUNT; i++) {
        const el = refs[i];
        if (!el) continue;

        let rawT = ((i * PITCH_U - offset) % TOTAL_TRACK_U + TOTAL_TRACK_U) % TOTAL_TRACK_U;
        const t = rawT > TOTAL_TRACK_U / 2 ? rawT - TOTAL_TRACK_U : rawT;

        const normT = t / radiusU;
        const xU = centerX + t * (1 + 0.083 * normT * normT);
        const d = Math.abs(xU - centerX) / radiusU;

        const wU = 170 + 48 * d * d;
        const qL = Math.abs(xU - wU / 2 - centerX) / radiusU;
        const qR = Math.abs(xU + wU / 2 - centerX) / radiusU;

        const hLU = 280 + 92 * Math.pow(Math.min(qL, 1.35), 2.6);
        const hRU = 280 + 92 * Math.pow(Math.min(qR, 1.35), 2.6);
        const ycU = centerY - 12 * d * d;

        const scale = isMobile ? u * 0.58 : u;
        const wPx = wU * scale;
        const hLPx = hLU * scale;
        const hRPx = hRU * scale;
        const maxHPx = Math.max(hLPx, hRPx);
        const xPx = vw / 2 + (xU - centerX) * scale;
        const yPx = isMobile ? 128 : ycU * u;

        el.style.width = `${wPx.toFixed(1)}px`;
        el.style.height = `${maxHPx.toFixed(1)}px`;
        el.style.transform = `translate3d(${(xPx - wPx / 2).toFixed(1)}px, ${(
          yPx -
          maxHPx / 2
        ).toFixed(1)}px, 0)`;

        const yTL = (maxHPx - hLPx) / 2;
        const yTR = (maxHPx - hRPx) / 2;
        const yBR = (maxHPx + hRPx) / 2;
        const yBL = (maxHPx + hLPx) / 2;
        const rPx = 15 * scale;

        el.style.clipPath = `path('${roundedQuadPath(wPx, yTL, yTR, yBR, yBL, rPx)}')`;
      }
    };

    const tick = (now) => {
      const s = stateRef.current;
      if (!s.lastTime) s.lastTime = now;
      const dt = Math.min((now - s.lastTime) / 1000, 0.05);
      s.lastTime = now;

      if (!s.dragging) {
        if (Math.abs(s.velocity) > 1.5) {
          s.offset += s.velocity * dt;
          s.velocity *= Math.pow(0.05, dt); // ~95% decay per second
        } else {
          s.velocity = 0;
          if (!reducedMotion) {
            s.offset += AUTO_SPEED_U * dt;
          }
        }
      }

      if (window.innerWidth > 820) {
        layoutCards(cardRefs.current, s.u, 720, 687, false);
      } else {
        layoutCards(mobileCardRefs.current, s.mobileU, 320, 125, true);
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('resize', computeUnits);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const handlePointerDown = (e) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    const s = stateRef.current;
    s.dragging = true;
    s.lastX = e.clientX;
    s.dragDist = 0;
    s.velocity = 0;
    setIsDragging(true);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePointerMove = (e) => {
    const s = stateRef.current;
    if (!s.dragging) return;
    const dxPx = e.clientX - s.lastX;
    s.lastX = e.clientX;
    s.dragDist += Math.abs(dxPx);

    const activeU = window.innerWidth > 820 ? s.u : s.mobileU * 0.58;
    const dxU = dxPx / Math.max(activeU, 0.2);
    s.offset -= dxU;
    s.velocity = -dxU * 26;
  };

  const handlePointerUp = () => {
    const s = stateRef.current;
    s.dragging = false;
    setIsDragging(false);
  };

  const handleCardClick = () => {
    if (stateRef.current.dragDist > 8) return;
    navigate(user ? '/dashboard' : '/auth?mode=signup');
  };

  const ctaTarget = user ? '/dashboard' : '/auth?mode=signup';

  return (
    <section
      className={
        backgroundMode
          ? 'pointer-events-none absolute inset-0 overflow-hidden bg-transparent select-none'
          : 'relative w-full overflow-hidden bg-transparent select-none'
      }
      aria-hidden={backgroundMode || undefined}
    >
      {/* ══════════════════════════════════════════════
          DESKTOP 1440×1080 PROPORTIONAL STAGE (> 820px)
          ══════════════════════════════════════════════ */}
      <div className="hidden min-[821px]:flex relative w-full justify-center overflow-hidden">
        {/* Full-bleed Curved 3D Cylinder Video/Visual Carousel */}
        <div
          ref={trackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`hero-anim-carousel absolute inset-0 z-10 touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {HERO_CARDS.map((card, i) => (
            <div
              key={`${card.label}-${i}`}
              ref={(el) => (cardRefs.current[i] = el)}
              onClick={handleCardClick}
              className="group absolute left-0 top-0 overflow-hidden bg-[#DAE7C7]"
              style={{ willChange: 'transform, clip-path' }}
            >
              <img
                src={card.src}
                alt={card.label}
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08482D]/60 via-transparent to-transparent" />
              <div
                className="pointer-events-none absolute flex items-center gap-2"
                style={{
                  left: 'calc(14 * var(--u))',
                  bottom: 'calc(14 * var(--u))',
                  right: 'calc(14 * var(--u))',
                }}
              >
                <span
                  className="flex shrink-0 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-md"
                  style={{
                    width: 'calc(28 * var(--u))',
                    height: 'calc(28 * var(--u))',
                  }}
                >
                  <Play
                    className="fill-white"
                    style={{
                      width: 'calc(11 * var(--u))',
                      height: 'calc(11 * var(--u))',
                      marginLeft: 'calc(1.5 * var(--u))',
                    }}
                  />
                </span>
                <span
                  className="truncate font-medium text-white/95 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                  style={{ fontSize: 'calc(12 * var(--u))' }}
                >
                  {card.label}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div
          ref={frameRef}
          className="pointer-events-none relative z-20 shrink-0"
          style={{
            width: 'calc(1440 * var(--u, 1px))',
            height: 'calc(1080 * var(--u, 1px))',
          }}
        >
          {!backgroundMode && (
            <>
              {/* Mint Badge */}
              <div
                className="absolute left-0 right-0 flex justify-center"
                style={{ top: 'calc(90 * var(--u))' }}
              >
                <div
                  className="hero-anim-pop flex items-center justify-center rounded-full bg-[#DAE7C7] font-medium text-[#08482D]"
                  style={{
                    height: 'calc(37 * var(--u))',
                    padding: '0 calc(20 * var(--u))',
                    fontSize: 'calc(16.2 * var(--u))',
                    whiteSpace: 'nowrap',
                  }}
                >
                  Trusted by eco-makers · Powered by Gemini AI
                </div>
              </div>

              {/* Headline */}
              <h1
                className="absolute left-0 right-0 text-center font-display font-bold text-[#000000]"
                style={{
                  top: 'calc(154 * var(--u))',
                  fontSize: 'calc(88 * var(--u))',
                  lineHeight: 'calc(92 * var(--u))',
                }}
              >
                <span
                  className="hero-anim-line-1 block"
                  style={{ letterSpacing: '-0.038em' }}
                >
                  Captivate Waste
                </span>
                <span
                  className="hero-anim-line-2 block"
                  style={{ letterSpacing: '-0.028em' }}
                >
                  into <span className="text-[#08482D]">Creative Reuse</span>
                </span>
              </h1>

              {/* Subline */}
              <div
                className="absolute left-0 right-0 flex justify-center"
                style={{ top: 'calc(368 * var(--u))' }}
              >
                <p
                  className="hero-anim-sub text-center font-normal text-[#6F6F6F]"
                  style={{
                    width: 'calc(620 * var(--u))',
                    fontSize: 'calc(20.8 * var(--u))',
                    lineHeight: 'calc(31 * var(--u))',
                    letterSpacing: '-0.012em',
                  }}
                >
                  Identify discarded objects from a photo or note, evaluate their real condition safely,
                  and follow step-by-step DIY tutorials that keep useful materials out of landfills.
                </p>
              </div>
            </>
          )}

          {/* Left "//" Doodle */}
          <svg
            viewBox="0 0 60 60"
            className="pointer-events-none absolute text-[#08482D]"
            style={{
              left: 'calc(263 * var(--u))',
              top: 'calc(362 * var(--u))',
              width: 'calc(44 * var(--u))',
              height: 'calc(44 * var(--u))',
            }}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M18 46 L28 12 M34 46 L44 12"
              stroke="currentColor"
              strokeWidth="3.5"
              strokeLinecap="round"
              className="doodle-stroke"
            />
          </svg>

          {/* Right Handwritten Note + Curving Arrow */}
          <div
            className="hero-anim-note pointer-events-none absolute font-hand font-semibold text-[#08482D]"
            style={{
              left: 'calc(1210 * var(--u))',
              top: 'calc(285 * var(--u))',
              fontSize: 'calc(28 * var(--u))',
              lineHeight: 'calc(30 * var(--u))',
              rotate: '16deg',
              textAlign: 'center',
            }}
          >
            5 AI ideas
            <br />
            per item
          </div>
          <svg
            viewBox="0 0 110 150"
            className="pointer-events-none absolute text-[#08482D]"
            style={{
              left: 'calc(1205 * var(--u))',
              top: 'calc(358 * var(--u))',
              width: 'calc(95 * var(--u))',
              height: 'calc(130 * var(--u))',
            }}
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M72 6 C92 48, 86 102, 34 134 M34 134 L48 120 M34 134 L50 139"
              stroke="currentColor"
              strokeWidth="2.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="doodle-stroke"
            />
          </svg>

          {/* CTA wrapper needs pointer-events-auto since frameRef is pointer-events-none */}
          {!backgroundMode && (
            <>
              {/* Bottom-left "Free & safe" Caveat Note + Arrow */}
              <div
                className="hero-anim-note pointer-events-none absolute font-hand font-semibold text-[#08482D]"
                style={{
                  left: 'calc(448 * var(--u))',
                  top: 'calc(882 * var(--u))',
                  fontSize: 'calc(27 * var(--u))',
                  rotate: '24deg',
                }}
              >
                Free &amp; safe
              </div>
              <svg
                viewBox="0 0 80 50"
                className="pointer-events-none absolute text-[#08482D]"
                style={{
                  left: 'calc(540 * var(--u))',
                  top: 'calc(874 * var(--u))',
                  width: 'calc(66 * var(--u))',
                  height: 'calc(42 * var(--u))',
                }}
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M6 34 C26 36, 44 28, 66 16 M66 16 L54 14 M66 16 L60 27"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="doodle-stroke"
                />
              </svg>

              {/* Dashed Outline Ring + Forest Green CTA Pill */}
              <div
                className="hero-anim-cta pointer-events-auto absolute flex items-center justify-center rounded-full border-2 border-dashed border-[#08482D]/60"
                style={{
                  left: 'calc(617 * var(--u))',
                  top: 'calc(854 * var(--u))',
                  width: 'calc(206 * var(--u))',
                  height: 'calc(74 * var(--u))',
                }}
              >
                <button
                  type="button"
                  onClick={() => navigate(ctaTarget)}
                  data-cursor="80"
                  className="flex items-center justify-center gap-2 rounded-full bg-[#08482D] font-semibold text-white transition-transform duration-200 hover:scale-[1.03] active:scale-[0.98]"
                  style={{
                    width: 'calc(188 * var(--u))',
                    height: 'calc(58 * var(--u))',
                    fontSize: 'calc(16.5 * var(--u))',
                  }}
                >
                  <Sparkles
                    style={{
                      width: 'calc(16 * var(--u))',
                      height: 'calc(16 * var(--u))',
                    }}
                  />
                  {user ? 'Open Dashboard' : 'Start Reusing'}
                </button>
              </div>
            </>
          )}
        </div>
      </div>

      {/* ══════════════════════════════════════════════
          MOBILE / TABLET STACKED HERO (<= 820px)
          ══════════════════════════════════════════════ */}
      <div className="flex min-[821px]:hidden flex-col items-center px-4 pb-12 pt-8 text-center">
        {!backgroundMode && (
          <>
            <div className="hero-anim-pop inline-flex items-center rounded-full bg-[#DAE7C7] px-4 py-1.5 text-xs font-medium text-[#08482D]">
              Trusted by eco-makers · Gemini AI
            </div>

            <h1
              className="hero-anim-line-1 mt-5 font-display font-bold tracking-[-0.03em] text-[#000000]"
              style={{ fontSize: 'clamp(36px, 9.5vw, 54px)', lineHeight: 1.04 }}
            >
              Captivate Waste into{' '}
              <span className="text-[#08482D]">Creative Reuse</span>
            </h1>

            <p className="hero-anim-sub mt-4 max-w-md text-sm leading-relaxed text-[#6F6F6F]">
              Identify discarded objects from a photo or note, evaluate their condition safely, and
              follow step-by-step DIY tutorials.
            </p>
          </>
        )}

        {/* Mobile Curved Carousel (250px band) */}
        <div
          ref={mobileTrackRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className={`hero-anim-carousel relative mt-6 h-[250px] w-full overflow-hidden touch-pan-y ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          {HERO_CARDS.map((card, i) => (
            <div
              key={`mob-${card.label}`}
              ref={(el) => (mobileCardRefs.current[i] = el)}
              onClick={handleCardClick}
              className="absolute left-0 top-0 overflow-hidden bg-[#DAE7C7]"
              style={{ willChange: 'transform, clip-path' }}
            >
              <img
                src={card.src}
                alt={card.label}
                draggable={false}
                className="h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08482D]/50 via-transparent to-transparent" />
              <span className="pointer-events-none absolute bottom-2.5 left-2.5 flex h-6 w-6 items-center justify-center rounded-full bg-white/25 text-white backdrop-blur-md">
                <Play className="ml-0.5 h-2.5 w-2.5 fill-white" />
              </span>
            </div>
          ))}
        </div>

        {/* Mobile CTA + Caveat Note */}
        {!backgroundMode && (
          <div className="hero-anim-cta mt-6 flex flex-col items-center">
            <div className="flex h-[68px] w-[196px] items-center justify-center rounded-full border-2 border-dashed border-[#08482D]/60">
              <button
                type="button"
                onClick={() => navigate(ctaTarget)}
                className="flex h-[52px] w-[178px] items-center justify-center gap-2 rounded-full bg-[#08482D] text-sm font-semibold text-white transition active:scale-95"
              >
                <Sparkles className="h-4 w-4" />
                {user ? 'Open Dashboard' : 'Start Reusing'}
              </button>
            </div>
            <span className="hero-anim-note mt-2 font-hand text-xl font-semibold text-[#08482D] -rotate-3">
              Free &amp; safe
            </span>
          </div>
        )}
      </div>
    </section>
  );
}
