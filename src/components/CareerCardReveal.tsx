import { useEffect, useRef, useState } from 'react';

interface CareerCardRevealProps {
  title: string;
  image: string;
  streamLabel: string;
  onComplete: () => void;
}

const SPARKLES = [
  { top: '18%', left: '22%', size: 6, delay: '1.15s', tx: '-90px', ty: '-70px' },
  { top: '24%', left: '78%', size: 5, delay: '1.22s', tx: '95px', ty: '-60px' },
  { top: '42%', left: '14%', size: 7, delay: '1.3s', tx: '-115px', ty: '-15px' },
  { top: '48%', left: '84%', size: 6, delay: '1.28s', tx: '110px', ty: '10px' },
  { top: '70%', left: '24%', size: 5, delay: '1.35s', tx: '-85px', ty: '65px' },
  { top: '72%', left: '76%', size: 7, delay: '1.4s', tx: '90px', ty: '70px' },
  { top: '14%', left: '50%', size: 5, delay: '1.25s', tx: '0px', ty: '-95px' },
  { top: '80%', left: '50%', size: 6, delay: '1.38s', tx: '0px', ty: '90px' },
  { top: '34%', left: '30%', size: 4, delay: '1.5s', tx: '-70px', ty: '-40px' },
  { top: '36%', left: '70%', size: 4, delay: '1.55s', tx: '70px', ty: '-40px' },
  { top: '62%', left: '32%', size: 4, delay: '1.6s', tx: '-65px', ty: '45px' },
  { top: '60%', left: '68%', size: 4, delay: '1.65s', tx: '65px', ty: '45px' },
];

export function CareerCardReveal({
  title,
  image,
  streamLabel,
  onComplete,
}: CareerCardRevealProps) {
  const [exiting, setExiting] = useState(false);
  const onCompleteRef = useRef(onComplete);
  const completedRef = useRef(false);
  const skipTimerRef = useRef<number | null>(null);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  const finishOnce = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    onCompleteRef.current();
  };

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    const holdDuration = prefersReducedMotion ? 1600 : 3900;
    const exitDuration = 550;

    const exitTimer = window.setTimeout(() => setExiting(true), holdDuration);
    const doneTimer = window.setTimeout(finishOnce, holdDuration + exitDuration);

    return () => {
      window.clearTimeout(exitTimer);
      window.clearTimeout(doneTimer);
      if (skipTimerRef.current !== null) {
        window.clearTimeout(skipTimerRef.current);
      }
    };
  }, []);

  const handleSkip = () => {
    if (exiting) return;
    setExiting(true);
    skipTimerRef.current = window.setTimeout(finishOnce, 300);
  };

  return (
    <div
      className={`no-print fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden transition-opacity duration-500 ${
        exiting ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background:
          'radial-gradient(circle at 50% 45%, #163331 0%, #0a1414 48%, #040707 100%)',
      }}
      role="dialog"
      aria-modal="true"
      aria-label={`Revealing your career archetype: ${title}`}
    >
      {/* Subtle skip button */}
      <button
        type="button"
        onClick={handleSkip}
        className="absolute top-5 right-5 px-3.5 py-1.5 rounded-full text-xs font-semibold text-[#e6c779]/80 hover:text-[#f8e1a1] border border-[#d4a948]/30 hover:border-[#d4a948]/70 bg-black/30 backdrop-blur-sm transition-colors cursor-pointer"
      >
        Skip →
      </button>

      {/* Center Stage */}
      <div className="relative flex flex-col items-center justify-center">
        {/* Pulsing golden aura */}
        <div className="reveal-aura pointer-events-none absolute w-[360px] h-[360px] sm:w-[460px] sm:h-[460px] rounded-full" />

        {/* Expanding shockwave ring */}
        <div className="reveal-ring pointer-events-none absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border-2 border-[#f0c75e]/70" />
        <div className="reveal-ring-delay pointer-events-none absolute w-[240px] h-[240px] sm:w-[300px] sm:h-[300px] rounded-full border border-[#d4a948]/50" />

        {/* Floating golden sparkles */}
        <div className="pointer-events-none absolute inset-0">
          {SPARKLES.map((sp, i) => (
            <span
              key={i}
              className="reveal-sparkle absolute rounded-full bg-[#f8dc8c]"
              style={
                {
                  top: sp.top,
                  left: sp.left,
                  width: `${sp.size}px`,
                  height: `${sp.size}px`,
                  boxShadow: '0 0 12px 3px rgba(245, 200, 76, 0.75)',
                  animationDelay: sp.delay,
                  '--tx': sp.tx,
                  '--ty': sp.ty,
                } as React.CSSProperties
              }
            />
          ))}
        </div>

        {/* 3D Rising + Rotating Card */}
        <div className="reveal-scene relative w-[235px] sm:w-[270px] aspect-[2/3]">
          <div className="reveal-card-mover w-full h-full">
            <div className="reveal-card-spinner relative w-full h-full">
              {/* Front Face */}
              <div className="reveal-face reveal-face-front absolute inset-0 rounded-2xl overflow-hidden border-2 border-[#d4a948]/80 bg-black shadow-[0_25px_70px_rgba(212,169,72,0.35)]">
                <img
                  src={image}
                  alt={title}
                  className="w-full h-full object-cover block"
                />
                {/* Diagonal gold shimmer sweep */}
                <div className="reveal-sheen pointer-events-none absolute inset-0" />
              </div>

              {/* Back Face (ornate obsidian & gold pattern shown mid-spin) */}
              <div className="reveal-face reveal-face-back absolute inset-0 rounded-2xl overflow-hidden border-2 border-[#d4a948]/85 bg-[#090909] flex items-center justify-center shadow-[0_25px_70px_rgba(212,169,72,0.35)]">
                <div className="w-[88%] h-[91%] rounded-xl border border-[#d4a948]/60 flex flex-col items-center justify-center relative">
                  <div className="w-24 h-24 rounded-full border border-[#d4a948]/40 flex items-center justify-center">
                    <svg
                      viewBox="0 0 64 64"
                      fill="none"
                      className="w-14 h-14 text-[#e2b857]"
                    >
                      <path
                        d="M32 6 L37 27 L58 32 L37 37 L32 58 L27 37 L6 32 L27 27 Z"
                        fill="currentColor"
                        opacity="0.9"
                      />
                      <circle
                        cx="32"
                        cy="32"
                        r="18"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        opacity="0.6"
                      />
                    </svg>
                  </div>
                  <span className="mt-4 text-[10px] tracking-[0.28em] font-bold text-[#e2b857]/85 uppercase">
                    BaseCamp Atlas
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Caption revealed after rotation */}
        <div className="reveal-caption mt-7 text-center px-4">
          <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#f0c75e]/85">
            Your Career Archetype
          </p>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-1 drop-shadow">
            {title}
          </h2>
          <p className="text-xs sm:text-sm text-[#c8dedb] mt-1">{streamLabel}</p>
        </div>
      </div>
    </div>
  );
}
