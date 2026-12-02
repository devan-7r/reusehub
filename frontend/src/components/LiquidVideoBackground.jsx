import { useEffect, useRef } from 'react';

const BG_VIDEO_URL =
  'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_083109_283f3553-e28f-428b-a723-d639c617eb2b.mp4';

export default function LiquidVideoBackground() {
  const videoRef = useRef(null);
  const rafRef = useRef(null);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    let active = true;

    const monitor = () => {
      if (!active || !video) return;
      const { currentTime, duration, paused, ended } = video;

      if (duration && !Number.isNaN(duration) && !paused && !ended) {
        const fadeDur = 0.5;
        if (currentTime < fadeDur) {
          video.style.opacity = String(Math.min(Math.max(currentTime / fadeDur, 0), 1));
        } else if (duration - currentTime <= fadeDur) {
          video.style.opacity = String(
            Math.min(Math.max((duration - currentTime) / fadeDur, 0), 1)
          );
        } else {
          video.style.opacity = '1';
        }
      }

      rafRef.current = requestAnimationFrame(monitor);
    };

    const onEnded = () => {
      video.style.opacity = '0';
      timeoutRef.current = setTimeout(() => {
        if (!active) return;
        video.currentTime = 0;
        video.play().catch(() => {});
      }, 100);
    };

    video.style.opacity = '0';
    video.addEventListener('ended', onEnded);
    video.play().catch(() => {});
    rafRef.current = requestAnimationFrame(monitor);

    return () => {
      active = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      video.removeEventListener('ended', onEnded);
    };
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-white"
      aria-hidden="true"
    >
      <video
        ref={videoRef}
        src={BG_VIDEO_URL}
        muted
        autoPlay
        playsInline
        preload="auto"
        className="absolute w-full object-cover"
        style={{
          top: '300px',
          inset: '300px 0 0 0',
          height: 'calc(100% - 300px)',
          opacity: 0,
        }}
      />
      <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-white" />
    </div>
  );
}
