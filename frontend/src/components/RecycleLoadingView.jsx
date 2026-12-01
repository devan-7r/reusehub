import { useEffect, useState } from 'react';
import { Sparkles } from 'lucide-react';

const LOADING_MESSAGES = [
  'Preparing your DIY blueprint...',
  'Listing exact materials and rupee costs...',
  'Generating step-by-step instructions...',
  'Verifying safety precautions...',
  'Curating helpful video guides...',
];

/**
 * Full-screen, razor-sharp vector Recycle Process animation shown after clicking "Make This"
 * until the instruction page finishes loading. No outer box, no blur, crisp at any DPI.
 */
export default function RecycleLoadingView({ projectTitle, objectName }) {
  const [msgIdx, setMsgIdx] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setMsgIdx((prev) => (prev + 1) % LOADING_MESSAGES.length);
    }, 1800);
    return () => clearInterval(timer);
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-gradient-to-b from-emerald-50/70 via-white to-emerald-50/50 px-6 text-center"
      role="status"
      aria-live="polite"
      aria-label="Loading DIY tutorial instructions"
    >
      <style>{`
        @keyframes recycleSpinSlow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        @keyframes recycleSpinReverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }
        @keyframes recyclePulseScale {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.04); }
        }
        @keyframes recycleProgressSweep {
          0% { transform: translateX(-100%); }
          100% { transform: translateX(220%); }
        }
      `}</style>

      <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
        <Sparkles className="h-3.5 w-3.5 text-emerald-600" />
        Building DIY Instructions
      </div>

      {/* Crisp High-DPI Vector Recycle Animation (no box, no blur) */}
      <div className="my-6 flex items-center justify-center">
        <svg
          width="240"
          height="240"
          viewBox="0 0 240 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="h-52 w-52 sm:h-60 sm:w-60"
          aria-hidden="true"
        >
          {/* Orbiting outer dots & motion accents */}
          <g
            style={{
              transformOrigin: '120px 120px',
              animation: 'recycleSpinSlow 6s linear infinite',
            }}
          >
            {/* Three accent dots */}
            <circle cx="120" cy="24" r="6.5" fill="#4ade80" stroke="#064e3b" strokeWidth="2.5" />
            <circle cx="204" cy="166" r="6.5" fill="#4ade80" stroke="#064e3b" strokeWidth="2.5" />
            <circle cx="36" cy="166" r="6.5" fill="#4ade80" stroke="#064e3b" strokeWidth="2.5" />

            {/* Crisp diagonal speed lines */}
            <line x1="176" y1="54" x2="194" y2="78" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />
            <line x1="196" y1="84" x2="201" y2="91" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />

            <line x1="142" y1="204" x2="108" y2="204" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />
            <line x1="99" y1="204" x2="90" y2="204" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />

            <line x1="44" y1="120" x2="58" y2="88" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />
            <line x1="62" y1="79" x2="66" y2="71" stroke="#064e3b" strokeWidth="3" strokeLinecap="round" />
          </g>

          {/* Main 3-Arrow Recycle Symbol rotating smoothly */}
          <g
            style={{
              transformOrigin: '120px 120px',
              animation: 'recycleSpinSlow 3.6s cubic-bezier(0.45, 0.05, 0.55, 0.95) infinite',
            }}
          >
            <g
              style={{
                transformOrigin: '120px 120px',
                animation: 'recyclePulseScale 1.8s ease-in-out infinite',
              }}
            >
              {[0, 120, 240].map((deg) => (
                <g key={deg} transform={`rotate(${deg} 120 120)`}>
                  {/* Curved green recycling arrow */}
                  <path
                    d="M 88 86 L 104 59 C 110 49 124 49 131 59 L 143 79 L 152 74 L 143 102 L 115 95 L 124 90 L 114 73 L 101 94 Z"
                    fill="#22c55e"
                    stroke="#064e3b"
                    strokeWidth="3.5"
                    strokeLinejoin="round"
                  />
                  {/* Subtle inner highlight */}
                  <path
                    d="M 107 64 C 112 57 121 57 126 64 L 135 79"
                    stroke="#86efac"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    fill="none"
                  />
                </g>
              ))}
            </g>
          </g>
        </svg>
      </div>

      {projectTitle && (
        <h2 className="max-w-lg text-2xl font-extrabold tracking-tight text-emerald-950 sm:text-3xl">
          {projectTitle}
        </h2>
      )}

      {objectName && (
        <p className="mt-1.5 text-sm font-semibold text-emerald-700">
          Transforming: {objectName}
        </p>
      )}

      <p className="mt-3 min-h-[24px] text-sm font-medium text-emerald-900/75">
        {LOADING_MESSAGES[msgIdx]}
      </p>

      <div className="mt-5 h-1.5 w-56 overflow-hidden rounded-full bg-emerald-100">
        <div
          className="h-full w-24 rounded-full bg-emerald-600"
          style={{ animation: 'recycleProgressSweep 1.3s ease-in-out infinite' }}
        />
      </div>
    </div>
  );
}
