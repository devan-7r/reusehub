export default function EcoBackground({ variant = 'subtle' }) {
  const isHero = variant === 'hero';

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Soft ambient botanical orbs */}
      <div
        className={`absolute -left-24 -top-24 rounded-full bg-emerald-200/40 blur-3xl ${
          isHero ? 'h-[28rem] w-[28rem]' : 'h-72 w-72 opacity-60'
        }`}
      />
      <div
        className={`absolute -right-24 top-1/4 rounded-full bg-teal-200/35 blur-3xl ${
          isHero ? 'h-[32rem] w-[32rem]' : 'h-80 w-80 opacity-50'
        }`}
      />
      {isHero && (
        <div className="absolute bottom-0 left-1/3 h-80 w-80 rounded-full bg-emerald-100/60 blur-3xl" />
      )}

      {/* Subtle circular sustainability orbital rings */}
      <svg
        viewBox="0 0 600 600"
        className={`absolute -right-28 -top-28 text-emerald-500/[0.07] animate-spin-slow ${
          isHero ? 'h-[36rem] w-[36rem]' : 'h-[26rem] w-[26rem]'
        }`}
        fill="none"
      >
        <circle
          cx="300"
          cy="300"
          r="250"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeDasharray="10 14"
        />
        <circle
          cx="300"
          cy="300"
          r="195"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="4 10"
        />
        <path
          d="M300 40 A260 260 0 0 1 515 160"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      </svg>

      {/* Floating organic leaf silhouettes */}
      <svg
        viewBox="0 0 120 120"
        className="absolute left-[6%] top-[18%] h-14 w-14 text-emerald-500/15 animate-leaf-sway"
        fill="currentColor"
      >
        <path d="M98 18C55 18 22 48 22 92c44 0 76-30 76-74Zm-62 58c8-18 24-34 44-42-16 18-26 34-32 48l-12-6Z" />
      </svg>

      {isHero && (
        <>
          <svg
            viewBox="0 0 120 120"
            className="hidden md:block absolute right-[8%] bottom-[16%] h-16 w-16 text-teal-600/15 animate-float-slow"
            fill="currentColor"
          >
            <path d="M24 22c42 0 74 30 74 74-44 0-74-32-74-74Zm14 16c16 14 28 32 34 46-12-12-24-26-34-46Z" />
          </svg>

          <svg
            viewBox="0 0 120 120"
            className="hidden lg:block absolute left-[46%] top-[12%] h-10 w-10 text-emerald-600/15 animate-float-slow"
            style={{ animationDelay: '1.4s' }}
            fill="currentColor"
          >
            <path d="M98 18C55 18 22 48 22 92c44 0 76-30 76-74Z" />
          </svg>
        </>
      )}
    </div>
  );
}
