import { useEffect, useRef } from 'react';

const BOARDS = [
  { label: 'Upload',   pct: 1 / 6 },
  { label: 'Describe', pct: 2 / 6 },
  { label: 'Discover', pct: 3 / 6 },
  { label: 'Apply',    pct: 4 / 6 },
  { label: 'Create',   pct: 5 / 6 },
];

const TRAIN_W   = 112;  // px
const TRAIN_TOP = 46;   // wheel bottoms land exactly on the bottom rail
const TIES      = 44;
const RAIL_Y    = 80;   // top rail y in container

export default function ScrollTrainTrack() {
  const containerRef = useRef(null);
  const trainRef     = useRef(null);
  const poleRefs     = useRef([]);

  useEffect(() => {
    const container = containerRef.current;
    const train     = trainRef.current;
    if (!container || !train) return;

    let targetProgress  = 0;
    let currentProgress = 0;
    let rafId = null;

    const apply = (p) => {
      train.style.left      = `${p * 100}%`;
      train.style.transform = `translateX(-${p * 100}%)`;

      const cw        = container.offsetWidth;
      const trainLeft  = p * (cw - TRAIN_W);
      const trainRight = trainLeft + TRAIN_W;
      BOARDS.forEach(({ pct }, i) => {
        const pole = poleRefs.current[i];
        if (!pole) return;
        pole.style.opacity = (pct * cw >= trainLeft && pct * cw <= trainRight) ? '0' : '1';
      });
    };

    const loop = () => {
      const delta = targetProgress - currentProgress;
      if (Math.abs(delta) < 0.00005) {
        currentProgress = targetProgress;
        apply(currentProgress);
        rafId = null;
        return;
      }
      currentProgress += delta * 0.028;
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

  /* ── Grey palette ── */
  const G = {
    dark  : '#4b5563',   // darkest grey (body)
    mid   : '#6b7280',   // medium grey
    light : '#9ca3af',   // light grey (details, spokes)
    rim   : '#374151',   // wheel rim stroke
    spoke : '#d1d5db',   // visible spokes
  };

  /* Static spoked wheel component */
  const Wheel = ({ cx, cy, r, spokeR }) => (
    <g>
      <circle cx={cx} cy={cy} r={r}      fill={G.mid}   stroke={G.rim}   strokeWidth="1.2"/>
      <line x1={cx}        y1={cy-spokeR} x2={cx}        y2={cy+spokeR} stroke={G.spoke} strokeWidth="0.9"/>
      <line x1={cx-spokeR} y1={cy}        x2={cx+spokeR} y2={cy}        stroke={G.spoke} strokeWidth="0.9"/>
      <line x1={cx-spokeR*0.7} y1={cy-spokeR*0.7} x2={cx+spokeR*0.7} y2={cy+spokeR*0.7} stroke={G.spoke} strokeWidth="0.7"/>
      <line x1={cx+spokeR*0.7} y1={cy-spokeR*0.7} x2={cx-spokeR*0.7} y2={cy+spokeR*0.7} stroke={G.spoke} strokeWidth="0.7"/>
      <circle cx={cx} cy={cy} r={r * 0.28} fill={G.light}/>
    </g>
  );

  return (
    <div
      ref={containerRef}
      className="relative w-full select-none overflow-hidden bg-white cursor-default"
      style={{ height: '110px' }}
      aria-hidden="true"
    >

      {/* ══ Station boards ══ */}
      {BOARDS.map(({ label, pct }, i) => (
        <div
          key={label}
          style={{
            position:'absolute', left:`${pct*100}%`, top:0,
            transform:'translateX(-50%)', zIndex:15,
            display:'flex', flexDirection:'column', alignItems:'center',
          }}
        >
          <div style={{
            background:'#fbbf24', border:'2.5px solid #b45309', borderRadius:'5px',
            padding:'3px 10px', fontSize:'11px', fontWeight:'800',
            color:'#1c1917', letterSpacing:'0.03em', whiteSpace:'nowrap',
            boxShadow:'0 2px 6px rgba(0,0,0,0.25)', lineHeight:'1.4',
          }}>
            {label}
          </div>
          <div
            ref={el => (poleRefs.current[i] = el)}
            style={{ display:'flex', flexDirection:'column', alignItems:'center', transition:'opacity 0.12s ease' }}
          >
            <div style={{ width:'2px', height:`${TRAIN_TOP - 20}px`, background:'#6b7280' }}/>
            <div style={{ width:'8px', height:'3px', background:'#4b5563', borderRadius:'1px' }}/>
          </div>
        </div>
      ))}

      {/* ══ SVG Railway track ══ */}
      <svg width="100%" height="100%" viewBox="0 0 1200 110"
        preserveAspectRatio="none"
        style={{ position:'absolute', top:0, left:0, zIndex:10 }}
      >
        {Array.from({ length: TIES }).map((_, i) => (
          <rect key={i}
            x={(i/TIES)*1200+3} y={RAIL_Y-2}
            width={22} height={18} fill="#4b5563" rx={2}
          />
        ))}
        <rect x={0} y={RAIL_Y}      width={1200} height={5} fill="#374151" rx={2}/>
        <rect x={0} y={RAIL_Y + 14} width={1200} height={5} fill="#374151" rx={2}/>
      </svg>

      {/* ══ Vintage Steam Locomotive — grey, no smoke, static wheels ══ */}
      <div
        ref={trainRef}
        style={{ position:'absolute', top:`${TRAIN_TOP}px`, left:'0%', willChange:'left,transform', zIndex:20 }}
      >
        <svg width={TRAIN_W} height="52" viewBox="0 0 112 52" fill="none" xmlns="http://www.w3.org/2000/svg">

          {/* ══ TENDER / CARGO CAR ══ */}
          <rect x="1"  y="20" width="24" height="16" fill={G.mid}  rx="1"/>
          {[5,9,13,17,21].map(x => (
            <line key={x} x1={x} y1="20" x2={x} y2="36" stroke={G.light} strokeWidth="0.7"/>
          ))}
          <rect x="1"  y="16" width="24" height="5"  fill={G.dark} rx="1"/>
          <rect x="1"  y="35" width="24" height="3"  fill={G.dark} rx="0.5"/>
          <Wheel cx={8}  cy={45} r={5.5} spokeR={4.5}/>
          <Wheel cx={19} cy={45} r={5.5} spokeR={4.5}/>

          {/* ══ COUPLING ══ */}
          <rect x="25" y="27" width="5" height="2.5" fill={G.light} rx="0.5"/>

          {/* ══ LOCOMOTIVE ══ */}

          {/* Trailing wheel */}
          <Wheel cx={35} cy={45} r={5} spokeR={4}/>

          {/* Cab */}
          <rect x="30" y="13" width="16" height="23" fill={G.mid}  rx="1.5"/>
          <rect x="33" y="17" width="8"  height="8"  fill={G.dark} rx="1"/>
          <rect x="32" y="16" width="10" height="10" fill="none"   stroke={G.light} strokeWidth="0.8" rx="1"/>
          <rect x="27" y="9"  width="21" height="5"  fill={G.dark} rx="2"/>
          <rect x="27" y="13" width="21" height="2"  fill={G.mid}/>

          {/* Boiler */}
          <rect x="44" y="23" width="38" height="13" fill={G.mid} rx="2"/>
          {[53,62,71].map(x => (
            <line key={x} x1={x} y1="23" x2={x} y2="36" stroke={G.light} strokeWidth="1"/>
          ))}
          <ellipse cx="82" cy="29.5" rx="2" ry="6.5" fill={G.dark}/>

          {/* Steam dome */}
          <ellipse cx="60" cy="22.5" rx="6.5" ry="4"   fill={G.dark}/>
          <ellipse cx="60" cy="22"   rx="5"   ry="2.5"  fill={G.mid}/>

          {/* Sand dome */}
          <ellipse cx="70" cy="23" rx="4" ry="3" fill={G.dark}/>

          {/* Chimney — no smoke */}
          <rect x="76" y="6"  width="7"  height="18" fill={G.dark} rx="1"/>
          <rect x="74" y="20" width="11" height="4"  fill={G.mid}  rx="0.5"/>
          <rect x="73" y="4"  width="13" height="4"  fill={G.mid}  rx="1.5"/>
          <rect x="74" y="3"  width="11" height="2"  fill={G.light} rx="1"/>

          {/* Running board */}
          <rect x="30" y="36" width="68" height="3" fill={G.dark} rx="0.5"/>

          {/* Steam chest / cylinders */}
          <rect x="80" y="29" width="14" height="9" fill={G.dark} rx="2"/>
          <rect x="88" y="31" width="8"  height="5" fill={G.mid}  rx="1"/>
          <line x1="92" y1="34" x2="100" y2="34" stroke={G.light} strokeWidth="1.5" strokeLinecap="round"/>

          {/* Headlight */}
          <circle cx="84" cy="26" r="3.5" fill={G.dark}  stroke={G.light} strokeWidth="0.6"/>
          <circle cx="84" cy="26" r="1.5" fill={G.light}/>

          {/* Cowcatcher */}
          <line x1="92" y1="38" x2="110" y2="47" stroke={G.mid}   strokeWidth="1.8" strokeLinecap="round"/>
          <line x1="92" y1="40" x2="110" y2="47" stroke={G.mid}   strokeWidth="1.4" strokeLinecap="round"/>
          <line x1="92" y1="42" x2="110" y2="47" stroke={G.light} strokeWidth="1.1" strokeLinecap="round"/>
          <line x1="94" y1="37" x2="94"  y2="44" stroke={G.mid}   strokeWidth="1.2"/>
          <rect x="92" y="47" width="19" height="2.5" fill={G.dark} rx="0.5"/>

          {/* Three large drive wheels */}
          <Wheel cx={49} cy={45} r={8} spokeR={6.5}/>
          <Wheel cx={62} cy={45} r={8} spokeR={6.5}/>
          <Wheel cx={75} cy={45} r={8} spokeR={6.5}/>

          {/* Connecting rods */}
          <rect x="49" y="43" width="26" height="2.5" fill={G.dark}  rx="1"/>
          <rect x="49" y="46" width="26" height="1.5" fill={G.light} rx="0.5"/>
          <circle cx="62" cy="37" r="2" fill={G.mid}/>

          {/* Pilot front wheels */}
          <Wheel cx={89} cy={47} r={4.5} spokeR={3.5}/>
          <Wheel cx={99} cy={47} r={4.5} spokeR={3.5}/>

        </svg>
      </div>

    </div>
  );
}
