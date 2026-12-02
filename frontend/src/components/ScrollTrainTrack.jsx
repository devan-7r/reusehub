import { useEffect, useMemo, useRef, useState } from 'react';

const BOARDS = [
  { label: 'Upload',   pct: 1 / 6 },
  { label: 'Describe', pct: 2 / 6 },
  { label: 'Discover', pct: 3 / 6 },
  { label: 'Apply',    pct: 4 / 6 },
  { label: 'Create',   pct: 5 / 6 },
];

const TRAIN_W = 108; // px
const SVG_W   = 1200;
const SVG_H   = 112;
const TIES    = 46;

// Curvy zigzag track function: y(t) in SVG coordinates (t in 0..1)
function trackY(t) {
  return 74 + 10 * Math.sin(t * Math.PI * 5);
}

// Derivative dy/dx in SVG space to tilt ties and train along the curve
function trackAngleDeg(t) {
  const dyDt = 10 * Math.PI * 5 * Math.cos(t * Math.PI * 5);
  const dyDx = dyDt / SVG_W;
  return (Math.atan(dyDx) * 180) / Math.PI;
}

function buildRailPath(yOffset = 0, steps = 120) {
  let d = '';
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const x = (t * SVG_W).toFixed(1);
    const y = (trackY(t) + yOffset).toFixed(1);
    d += i === 0 ? `M ${x} ${y}` : ` L ${x} ${y}`;
  }
  return d;
}

export default function ScrollTrainTrack() {
  const containerRef = useRef(null);
  const trainRef     = useRef(null);
  const poleRefs     = useRef([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [isMoving, setIsMoving] = useState(false);

  const { topRailPath, bottomRailPath, tiesData } = useMemo(() => {
    const ties = Array.from({ length: TIES }).map((_, i) => {
      const t = (i + 0.5) / TIES;
      const x = t * SVG_W;
      const y = trackY(t) + 5.5;
      const deg = trackAngleDeg(t);
      return { x, y, deg };
    });
    return {
      topRailPath: buildRailPath(0),
      bottomRailPath: buildRailPath(11),
      tiesData: ties,
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    const train     = trainRef.current;
    if (!container || !train) return;

    let targetProgress  = 0;
    let currentProgress = 0;
    let rafId = null;

    const apply = (p) => {
      const cw = container.offsetWidth || 1200;
      const xPx = p * (cw - TRAIN_W);
      const centerT = Math.min(Math.max((xPx + TRAIN_W * 0.5) / cw, 0), 1);
      const railYInContainer = (trackY(centerT) / SVG_H) * 96;
      const tiltDeg = trackAngleDeg(centerT) * 1.4;
      const topPx = railYInContainer - 36;

      train.style.transform = `translate3d(${xPx.toFixed(1)}px, ${topPx.toFixed(1)}px, 0) rotate(${tiltDeg.toFixed(2)}deg)`;

      const trainLeft  = xPx;
      const trainRight = xPx + TRAIN_W;

      let closest = 0;
      let minDist = Infinity;
      BOARDS.forEach(({ pct }, i) => {
        const dist = Math.abs(centerT - pct);
        if (dist < minDist) {
          minDist = dist;
          closest = i;
        }
        const pole = poleRefs.current[i];
        if (!pole) return;
        pole.style.opacity =
          pct * cw >= trainLeft && pct * cw <= trainRight ? '0' : '1';
      });
      setActiveIdx((prev) => (prev !== closest ? closest : prev));
    };

    const loop = () => {
      const delta = targetProgress - currentProgress;
      if (Math.abs(delta) < 0.00005) {
        currentProgress = targetProgress;
        apply(currentProgress);
        setIsMoving(false);
        rafId = null;
        return;
      }
      setIsMoving(true);
      currentProgress += delta * 0.08;
      apply(currentProgress);
      rafId = requestAnimationFrame(loop);
    };

    const onScroll = () => {
      const maxScroll = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0
      );
      const scrollTop = window.scrollY || window.pageYOffset || 0;
      targetProgress = maxScroll > 0 ? Math.min(Math.max(scrollTop / maxScroll, 0), 1) : 0;
      if (!rafId) rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    apply(0);
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  /* ── Forest-mint studio palette ── */
  const G = {
    dark  : '#063a24',
    mid   : '#08482D',
    light : '#4ea16a',
    rim   : '#042315',
    spoke : '#DAE7C7',
  };

  const Wheel = ({ cx, cy, r, spokeR }) => (
    <g>
      <circle cx={cx} cy={cy} r={r} fill={G.mid} stroke={G.rim} strokeWidth="1.2" />
      <line x1={cx} y1={cy - spokeR} x2={cx} y2={cy + spokeR} stroke={G.spoke} strokeWidth="0.9" />
      <line x1={cx - spokeR} y1={cy} x2={cx + spokeR} y2={cy} stroke={G.spoke} strokeWidth="0.9" />
      <line x1={cx - spokeR * 0.7} y1={cy - spokeR * 0.7} x2={cx + spokeR * 0.7} y2={cy + spokeR * 0.7} stroke={G.spoke} strokeWidth="0.7" />
      <line x1={cx + spokeR * 0.7} y1={cy - spokeR * 0.7} x2={cx - spokeR * 0.7} y2={cy + spokeR * 0.7} stroke={G.spoke} strokeWidth="0.7" />
      <circle cx={cx} cy={cy} r={r * 0.28} fill={G.light} />
    </g>
  );

  return (
    <div className="sticky bottom-0 z-30 w-full overflow-x-clip border-t border-black/10 bg-white/80 backdrop-blur-md pointer-events-none" aria-hidden="true">
      <div
        ref={containerRef}
        className="relative w-full select-none overflow-visible cursor-default"
        style={{ height: '96px' }}
      >
        {/* ══ Station boards along the curvy track ══ */}
        {BOARDS.map(({ label, pct }, i) => {
          const isActive = i <= activeIdx;
          const boardRailY = (trackY(pct) / SVG_H) * 96;
          const poleHeight = Math.max(boardRailY - 24, 6);
          return (
            <div
              key={label}
              style={{
                position: 'absolute',
                left: `${pct * 100}%`,
                top: '6px',
                transform: 'translateX(-50%)',
                zIndex: 15,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
              }}
            >
              <div
                className={`rounded-full px-3 py-0.5 text-[11px] font-bold tracking-wide whitespace-nowrap transition-colors duration-300 border ${
                  isActive
                    ? 'bg-[#08482D] text-[#F5F8EF] border-[#08482D] shadow-sm'
                    : 'bg-[#DAE7C7] text-[#08482D] border-[#08482D]/25'
                }`}
              >
                {label}
              </div>
              <div
                ref={(el) => (poleRefs.current[i] = el)}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  transition: 'opacity 0.12s ease',
                }}
              >
                <div style={{ width: '2px', height: `${poleHeight}px`, background: '#08482D', opacity: 0.35 }} />
                <div style={{ width: '8px', height: '3px', background: '#08482D', borderRadius: '1px', opacity: 0.45 }} />
              </div>
            </div>
          );
        })}

        {/* ══ Curvy Zigzag SVG Railway Track ══ */}
        <svg
          width="100%"
          height="100%"
          viewBox={`0 0 ${SVG_W} ${SVG_H}`}
          preserveAspectRatio="none"
          style={{ position: 'absolute', top: 0, left: 0, zIndex: 10 }}
        >
          {tiesData.map((tie, i) => (
            <rect
              key={i}
              x={tie.x - 9}
              y={tie.y - 8}
              width={18}
              height={16}
              fill="#DAE7C7"
              rx={2}
              transform={`rotate(${tie.deg.toFixed(2)} ${tie.x.toFixed(1)} ${tie.y.toFixed(1)})`}
            />
          ))}
          <path
            d={topRailPath}
            fill="none"
            stroke="#08482D"
            strokeOpacity="0.7"
            strokeWidth="3.5"
            strokeLinecap="butt"
          />
          <path
            d={bottomRailPath}
            fill="none"
            stroke="#08482D"
            strokeOpacity="0.7"
            strokeWidth="3.5"
            strokeLinecap="butt"
          />
        </svg>

        {/* ══ Vintage Steam Locomotive (tilts & smokes while moving) ══ */}
        <div
          ref={trainRef}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            transformOrigin: '50% 85%',
            willChange: 'transform',
            zIndex: 20,
          }}
        >
          {/* Chimney Smoke Puffs (active while moving) */}
          <div
            className={`pointer-events-none absolute transition-opacity duration-300 ${
              isMoving ? 'opacity-100' : 'opacity-0'
            }`}
            style={{ left: '72px', top: '-4px' }}
          >
            {[0, 0.22, 0.44, 0.66, 0.88].map((delay, idx) => (
              <span
                key={idx}
                className="train-smoke-puff absolute block rounded-full bg-[#DAE7C7]/85 blur-[1px]"
                style={{
                  width: `${8 + (idx % 3) * 2}px`,
                  height: `${8 + (idx % 3) * 2}px`,
                  animationDelay: `${delay}s`,
                }}
              />
            ))}
          </div>
          <svg width={TRAIN_W} height="50" viewBox="0 0 112 52" fill="none" xmlns="http://www.w3.org/2000/svg">
            <rect x="1" y="20" width="24" height="16" fill={G.mid} rx="1" />
            {[5, 9, 13, 17, 21].map((x) => (
              <line key={x} x1={x} y1="20" x2={x} y2="36" stroke={G.light} strokeWidth="0.7" />
            ))}
            <rect x="1" y="16" width="24" height="5" fill={G.dark} rx="1" />
            <rect x="1" y="35" width="24" height="3" fill={G.dark} rx="0.5" />
            <Wheel cx={8} cy={45} r={5.5} spokeR={4.5} />
            <Wheel cx={19} cy={45} r={5.5} spokeR={4.5} />
            <rect x="25" y="27" width="5" height="2.5" fill={G.light} rx="0.5" />
            <Wheel cx={35} cy={45} r={5} spokeR={4} />
            <rect x="30" y="13" width="16" height="23" fill={G.mid} rx="1.5" />
            <rect x="33" y="17" width="8" height="8" fill={G.dark} rx="1" />
            <rect x="32" y="16" width="10" height="10" fill="none" stroke={G.light} strokeWidth="0.8" rx="1" />
            <rect x="27" y="9" width="21" height="5" fill={G.dark} rx="2" />
            <rect x="27" y="13" width="21" height="2" fill={G.mid} />
            <rect x="44" y="23" width="38" height="13" fill={G.mid} rx="2" />
            {[53, 62, 71].map((x) => (
              <line key={x} x1={x} y1="23" x2={x} y2="36" stroke={G.light} strokeWidth="1" />
            ))}
            <ellipse cx="82" cy="29.5" rx="2" ry="6.5" fill={G.dark} />
            <ellipse cx="60" cy="22.5" rx="6.5" ry="4" fill={G.dark} />
            <ellipse cx="60" cy="22" rx="5" ry="2.5" fill={G.mid} />
            <ellipse cx="70" cy="23" rx="4" ry="3" fill={G.dark} />
            <rect x="76" y="6" width="7" height="18" fill={G.dark} rx="1" />
            <rect x="74" y="20" width="11" height="4" fill={G.mid} rx="0.5" />
            <rect x="73" y="4" width="13" height="4" fill={G.mid} rx="1.5" />
            <rect x="74" y="3" width="11" height="2" fill={G.light} rx="1" />
            <rect x="30" y="36" width="68" height="3" fill={G.dark} rx="0.5" />
            <rect x="80" y="29" width="14" height="9" fill={G.dark} rx="2" />
            <rect x="88" y="31" width="8" height="5" fill={G.mid} rx="1" />
            <line x1="92" y1="34" x2="100" y2="34" stroke={G.light} strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="84" cy="26" r="3.5" fill={G.dark} stroke={G.light} strokeWidth="0.6" />
            <circle cx="84" cy="26" r="1.5" fill="#DAE7C7" />
            <line x1="92" y1="38" x2="110" y2="47" stroke={G.mid} strokeWidth="1.8" strokeLinecap="round" />
            <line x1="92" y1="40" x2="110" y2="47" stroke={G.mid} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="92" y1="42" x2="110" y2="47" stroke={G.light} strokeWidth="1.1" strokeLinecap="round" />
            <line x1="94" y1="37" x2="94" y2="44" stroke={G.mid} strokeWidth="1.2" />
            <rect x="92" y="47" width="19" height="2.5" fill={G.dark} rx="0.5" />
            <Wheel cx={49} cy={45} r={8} spokeR={6.5} />
            <Wheel cx={62} cy={45} r={8} spokeR={6.5} />
            <Wheel cx={75} cy={45} r={8} spokeR={6.5} />
            <rect x="49" y="43" width="26" height="2.5" fill={G.dark} rx="1" />
            <rect x="49" y="46" width="26" height="1.5" fill={G.light} rx="0.5" />
            <circle cx="62" cy="37" r="2" fill={G.mid} />
            <Wheel cx={89} cy={47} r={4.5} spokeR={3.5} />
            <Wheel cx={99} cy={47} r={4.5} spokeR={3.5} />
          </svg>
        </div>
      </div>
    </div>
  );
}
