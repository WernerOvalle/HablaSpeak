import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { courseProgress } from '@/lib/progress';
import { StreakFlame } from '@/components/StreakFlame';
import { BarChart, ColumnChart } from '@/components/CampusCharts';
import { studentDashboard } from '@/lib/dashboard';

export default async function ProgressPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const enrollments = await prisma.enrollment.findMany({ where: { userId: user.id }, include: { course: true } });
  const attempts = await prisma.examAttempt.findMany({
    where: { userId: user.id },
    include: { exam: true },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });
  const certificates = await prisma.certificate.findMany({ where: { userId: user.id }, include: { course: true } });
  const rows = await Promise.all(enrollments.map(async (item) => ({
    title: item.course.title,
    slug: item.course.slug,
    progress: await courseProgress(user.id, item.courseId),
  })));
  const dashboard = await studentDashboard(user.id);

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <h1>Tu progreso</h1>
      <StreakFlame days={user.streakCurrent} />
      <p className="muted">Avance medio: {dashboard.average}%</p>
      <div className="chart-grid">
        <BarChart title="Avance por curso" items={dashboard.courseBars} suffix="%" />
        <ColumnChart title="Actividad de 14 días" items={dashboard.activity} />
      </div>
      {dashboard.scores.length ? <BarChart title="Notas de examen" items={dashboard.scores} suffix="%" /> : null}
      {rows.map((row) => (
        <Link key={row.slug} href={`/app/cursos/${row.slug}`} className="card" style={{ padding: 16 }}>
          <strong>{row.title}</strong>
          <p>{row.progress}% completado</p>
          <div style={{ height: 8, background: 'var(--line)', borderRadius: 99 }}>
            <div style={{ width: `${row.progress}%`, height: 8, background: 'var(--brand)', borderRadius: 99 }} />
          </div>
        </Link>
      ))}
      <section className="card" style={{ padding: 16 }}>
        <h2>Exámenes</h2>
        {attempts.map((item) => (
          <p key={item.id}>{item.exam.title}: {item.score}% {item.passed ? '· aprobado' : ''}</p>
        ))}
      </section>
      <section className="card" style={{ padding: 16 }}>
        <h2>Certificados</h2>
        {certificates.length === 0 ? <p className="muted">El certificado se emite al aprobar el examen y completar el 80% del curso.</p> : null}
        {certificates.map((item) => (
          <p key={item.id}>{item.course.title} · {item.code}</p>
        ))}
      </section>
      <Link href="/app/perfil" className="btn btn-ghost">Ver perfil</Link>
    </main>
  );
}
