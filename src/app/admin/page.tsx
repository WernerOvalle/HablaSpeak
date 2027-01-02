import Link from 'next/link';
import { BarChart, ColumnChart, DonutChart } from '@/components/CampusCharts';
import { adminDashboard } from '@/lib/dashboard';
import { FoldPanel } from '@/components/FoldPanel';

export default async function AdminHome() {
  const data = await adminDashboard();
  const cards = [
    ['Alumnos', data.students],
    ['Membresías activas', data.activeStudents],
    ['Cursos', data.courses],
    ['Asesorías', data.leads],
    ['Exámenes', data.exams],
    ['Intentos', data.attempts],
    ['Aprobados', data.passed],
    ['Certificados', data.certificates],
  ];

  return (
    <div className="page-stack">
      <div>
        <h2 style={{ marginBottom: 6 }}>Dashboard</h2>
        <p className="muted">Membresías, avance de cursos, exámenes y actividad del campus.</p>
      </div>
      <div className="cards-3">
        {cards.map(([label, value]) => (
          <article key={String(label)} className="card" style={{ padding: 18 }}>
            <p className="muted">{label}</p>
            <strong style={{ fontSize: 36 }}>{value}</strong>
          </article>
        ))}
      </div>
      <FoldPanel title="Membresías y exámenes" open>
        <div className="chart-grid">
          <DonutChart
            title="Membresías"
            slices={[
              { label: 'Activas', value: data.activeStudents, color: 'var(--brand)' },
              { label: 'Inactivas', value: data.inactiveStudents, color: 'var(--accent)' },
            ]}
          />
          <DonutChart
            title="Resultados de exámenes"
            slices={[
              { label: 'Aprobados', value: data.passed, color: 'var(--ok)' },
              { label: 'Por reforzar', value: data.failed, color: 'var(--gold)' },
            ]}
          />
        </div>
      </FoldPanel>
      <FoldPanel title="Alumnos y avance" open>
        <BarChart title="Alumnos por nivel" items={data.levelBars} />
        <BarChart title="Avance medio por curso" items={data.courseBars} suffix="%" />
      </FoldPanel>
      <FoldPanel title="Actividad de 14 días">
        <ColumnChart title="Actividad de los últimos 14 días" items={data.activity} />
      </FoldPanel>
      <p>
        <Link href="/admin/progreso" className="btn btn-primary">Ver progreso de alumnos</Link>
      </p>
    </div>
  );
}
