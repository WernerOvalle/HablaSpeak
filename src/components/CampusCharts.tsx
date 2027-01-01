type Point = { label: string; value: number };
type Slice = { label: string; value: number; color: string };

function maxValue(items: Point[]) {
  return Math.max(1, ...items.map((item) => item.value));
}

export function BarChart({ title, items, suffix = '' }: { title: string; items: Point[]; suffix?: string }) {
  const max = maxValue(items);
  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      {items.length === 0 ? <p className="muted">Todavía no hay datos para esta gráfica.</p> : null}
      <div className="bar-chart">
        {items.map((item) => (
          <div key={item.label} className="bar-row">
            <div className="bar-meta">
              <span>{item.label}</span>
              <strong>{item.value}{suffix}</strong>
            </div>
            <div className="bar-track" aria-hidden="true">
              <span style={{ width: `${Math.round((item.value / max) * 100)}%` }} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function ColumnChart({ title, items }: { title: string; items: Point[] }) {
  const max = maxValue(items);
  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      {items.every((item) => item.value === 0) ? <p className="muted">Todavía no hay actividad en estos días.</p> : null}
      <div className="column-chart" role="img" aria-label={title}>
        {items.map((item) => (
          <div key={item.label} className="column-item">
            <strong>{item.value}</strong>
            <span className="column-bar" style={{ height: `${Math.max(8, Math.round((item.value / max) * 120))}px` }} />
            <small>{item.label}</small>
          </div>
        ))}
      </div>
    </section>
  );
}

export function DonutChart({ title, slices }: { title: string; slices: Slice[] }) {
  const total = slices.reduce((sum, item) => sum + item.value, 0);
  const radius = 42;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;

  return (
    <section className="card chart-card">
      <h2>{title}</h2>
      {total === 0 ? <p className="muted">Todavía no hay datos para esta gráfica.</p> : null}
      <div className="donut-wrap">
        <svg viewBox="0 0 120 120" className="donut" aria-hidden="true">
          <circle cx="60" cy="60" r={radius} className="donut-bg" />
          {slices.map((slice) => {
            const length = total ? (slice.value / total) * circumference : 0;
            const circle = (
              <circle
                key={slice.label}
                cx="60"
                cy="60"
                r={radius}
                className="donut-slice"
                stroke={slice.color}
                strokeDasharray={`${length} ${circumference - length}`}
                strokeDashoffset={-offset}
              />
            );
            offset += length;
            return circle;
          })}
          <text x="60" y="56" textAnchor="middle" className="donut-total">{total}</text>
          <text x="60" y="72" textAnchor="middle" className="donut-caption">total</text>
        </svg>
        <ul className="donut-legend">
          {slices.map((slice) => (
            <li key={slice.label}>
              <i style={{ background: slice.color }} />
              <span>{slice.label}</span>
              <strong>{slice.value}</strong>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
