import { useEffect, useRef } from 'react';

/**
 * Full-screen white loading overlay with a centered cycling animation,
 * GPU-composited 60fps progress bar (0% -> 100%), and preloaded video
 * to eliminate buffering or layout-reflow lag.
 */
export default function TrainLoadingOverlay({ visible, completed = false }) {
  const barRef = useRef(null);
  const pctRef = useRef(null);
  const videoRef = useRef(null);
  const progressRef = useRef(0);
  const completedRef = useRef(completed);

  completedRef.current = completed;

  // Control preloaded video playback cleanly without re-downloading on open
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (visible) {
      try {
        video.currentTime = 0;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {});
        }
      } catch {
        // ignore autoplay restrictions
      }
    } else {
      video.pause();
    }
  }, [visible]);

  // Smooth 60fps rAF progress animation via GPU transform: scaleX()
  useEffect(() => {
    if (!visible) {
      progressRef.current = 0;
      if (barRef.current) barRef.current.style.transform = 'scaleX(0)';
      if (pctRef.current) pctRef.current.textContent = 'Loading 0%';
      return;
    }

    let rafId = null;
    let lastTime = performance.now();
    let lastShownPct = -1;

    const tick = (now) => {
      const dt = Math.min((now - lastTime) / 1000, 0.1);
      lastTime = now;

      let p = progressRef.current;
      if (completedRef.current) {
        p = p + (100 - p) * Math.min(1, dt * 14);
        if (100 - p < 0.25) p = 100;
      } else if (p < 92) {
        const rate = p < 45 ? 16 : p < 75 ? 8 : 2.5;
        p = Math.min(92, p + rate * dt);
      }

      progressRef.current = p;

      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${p / 100})`;
      }

      const rounded = Math.round(p);
      if (pctRef.current && rounded !== lastShownPct) {
        lastShownPct = rounded;
        pctRef.current.textContent = `Loading ${rounded}%`;
      }

      if (!(completedRef.current && p >= 100)) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, [visible]);

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-white px-6 text-center transition-opacity duration-150 ${
        visible
          ? 'pointer-events-auto opacity-100 visible'
          : 'pointer-events-none opacity-0 invisible'
      }`}
      role="status"
      aria-live="polite"
      aria-hidden={!visible}
      aria-label="Analyzing waste item"
    >
      {/* Preloaded centered cycle animation (slightly larger as requested) */}
      <video
        ref={videoRef}
        src="/analyze-loading.mp4"
        loop
        muted
        playsInline
        preload="auto"
        className="h-32 w-auto max-w-[250px] object-contain sm:h-36 sm:max-w-[280px]"
      />

      {/* Smooth 60fps GPU-composited progress bar */}
      <div className="mt-5 h-2.5 w-64 overflow-hidden rounded-full bg-emerald-100 sm:w-72">
        <div
          ref={barRef}
          className="h-full w-full origin-left rounded-full bg-emerald-600"
          style={{
            transform: 'scaleX(0)',
            willChange: 'transform',
          }}
        />
      </div>

      {/* Loading percentage readout */}
      <p
        ref={pctRef}
        className="mt-3 text-sm font-bold tracking-wide text-emerald-950 tabular-nums"
      >
        Loading 0%
      </p>
    </div>
  );
}
