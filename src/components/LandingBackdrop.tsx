function smoothClosedPath(points: Array<[number, number]>) {
  const count = points.length;
  let path = `M ${points[0][0].toFixed(1)} ${points[0][1].toFixed(1)}`;

  for (let index = 0; index < count; index += 1) {
    const previous = points[(index - 1 + count) % count];
    const current = points[index];
    const next = points[(index + 1) % count];
    const after = points[(index + 2) % count];
    const control1x = current[0] + (next[0] - previous[0]) / 6;
    const control1y = current[1] + (next[1] - previous[1]) / 6;
    const control2x = next[0] - (after[0] - current[0]) / 6;
    const control2y = next[1] - (after[1] - current[1]) / 6;
    path += ` C ${control1x.toFixed(1)} ${control1y.toFixed(1)}, ${control2x.toFixed(1)} ${control2y.toFixed(1)}, ${next[0].toFixed(1)} ${next[1].toFixed(1)}`;
  }

  return `${path} Z`;
}

function contour(cx: number, cy: number, rx: number, ry: number, seed: number) {
  const points: Array<[number, number]> = [];
  const steps = 32;

  for (let index = 0; index < steps; index += 1) {
    const angle = (index / steps) * Math.PI * 2;
    const wobble =
      1 +
      0.16 * Math.sin(angle * 3 + seed) +
      0.1 * Math.cos(angle * 5 + seed * 1.35) +
      0.05 * Math.sin(angle * 7 + seed * 0.7);
    points.push([cx + Math.cos(angle) * rx * wobble, cy + Math.sin(angle) * ry * wobble]);
  }

  return smoothClosedPath(points);
}

function ContourCluster({
  id,
  cx,
  cy,
  rx,
  ry,
  seed,
  rings,
}: {
  id: string;
  cx: number;
  cy: number;
  rx: number;
  ry: number;
  seed: number;
  rings: number;
}) {
  return (
    <svg className={`landing-waves landing-waves-${id}`} viewBox="0 0 720 560">
      <defs>
        <linearGradient id={`wave-grad-${id}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#67e8f9" />
          <stop offset="48%" stopColor="#818cf8" />
          <stop offset="100%" stopColor="#c084fc" />
        </linearGradient>
        <filter id={`wave-glow-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="3.1" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>
      <g filter={`url(#wave-glow-${id})`} fill="none" stroke={`url(#wave-grad-${id})`} strokeWidth="2.15">
        {Array.from({ length: rings }, (_, ring) => {
          const scale = 1 - ring * 0.072;
          return (
            <path
              key={`${id}-${ring}`}
              d={contour(cx, cy, rx * scale, ry * scale, seed + ring * 0.18)}
              opacity={0.92 - ring * 0.045}
            />
          );
        })}
      </g>
    </svg>
  );
}

export function LandingBackdrop() {
  return (
    <div className="landing-backdrop" aria-hidden="true">
      <div className="landing-glow landing-glow-a" />
      <div className="landing-glow landing-glow-b" />
      <div className="landing-glow landing-glow-c" />
      <ContourCluster id="a" cx={360} cy={250} rx={228} ry={182} seed={0.8} rings={14} />
      <ContourCluster id="b" cx={390} cy={300} rx={248} ry={162} seed={2.4} rings={13} />
    </div>
  );
}
