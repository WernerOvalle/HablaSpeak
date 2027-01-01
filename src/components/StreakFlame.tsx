'use client';

import { useEffect, useState } from 'react';

export function StreakFlame({ days }: { days: number }) {
  const safeDays = Math.max(0, days);
  const [shown, setShown] = useState(0);
  const lit = Math.min(safeDays, 7);

  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || safeDays === 0) {
      setShown(safeDays);
      return;
    }
    setShown(0);
    const started = performance.now();
    const duration = Math.min(900, 280 + safeDays * 70);
    let frame = 0;
    const tick = (now: number) => {
      const progress = Math.min(1, (now - started) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setShown(Math.round(safeDays * eased));
      if (progress < 1) frame = window.requestAnimationFrame(tick);
    };
    frame = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frame);
  }, [safeDays]);

  return (
    <div className="streak-card" aria-label={`Racha de práctica: ${safeDays} ${safeDays === 1 ? 'día' : 'días'}`}>
      <div className="streak-flame" aria-hidden="true">
        <span className="streak-glow" />
        <svg viewBox="0 0 64 80" className="streak-svg">
          <path className="streak-outer" d="M32 4c8 14 22 20 22 38 0 16-10 30-22 34C20 72 10 58 10 42 10 24 24 18 32 4z" />
          <path className="streak-inner" d="M32 28c4 8 12 12 12 22 0 9-5 16-12 19-7-3-12-10-12-19 0-10 8-14 12-22z" />
        </svg>
        <i className="streak-spark spark-a" />
        <i className="streak-spark spark-b" />
        <i className="streak-spark spark-c" />
      </div>
      <div>
        <p className="streak-kicker">Racha de práctica</p>
        <p className="streak-count">
          <strong>{shown}</strong>
          <span>{safeDays === 1 ? 'día seguido' : 'días seguidos'}</span>
        </p>
        <div className="streak-week" aria-hidden="true">
          {Array.from({ length: 7 }, (_, index) => (
            <span key={index} className={index < lit ? 'streak-day on' : 'streak-day'} style={{ animationDelay: `${index * 70}ms` }} />
          ))}
        </div>
      </div>
    </div>
  );
}
