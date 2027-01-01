import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { courseProgress } from '@/lib/progress';
import { StreakFlame } from '@/components/StreakFlame';
import { BarChart, ColumnChart } from '@/components/CampusCharts';
import { studentDashboard } from '@/lib/dashboard';

export default async function StudentHome() {
  const user = await getCurrentUser();
  if (!user) return null;

  const [enrollments, announcements, exams] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId: user.id, course: { published: true } },
      include: { course: true },
      orderBy: { createdAt: 'desc' },
    }),
    prisma.announcement.findMany({ where: { published: true }, orderBy: { createdAt: 'desc' }, take: 3 }),
    prisma.exam.findMany({ where: { status: 'PUBLISHED', course: { published: true } }, include: { course: true }, take: 3 }),
  ]);

  const cards = await Promise.all(
    enrollments.map(async (item) => ({
      ...item,
      progress: await courseProgress(user.id, item.courseId),
    }))
  );
  const dashboard = await studentDashboard(user.id);

  return (
    <main style={{ display: 'grid', gap: 16 }}>
      <section className="card" style={{ padding: 22 }}>
        <span className="chip">Alumno</span>
        <h1 style={{ marginBottom: 6 }}>Hola, {user.name.split(' ')[0]}</h1>
        <p className="muted">{user.branch?.name || 'En línea'}</p>
        <StreakFlame days={user.streakCurrent} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/app/tutor" className="btn btn-primary">Hablar con mi tutor</Link>
          <Link href="/app/practica" className="btn btn-ghost">Practicar inglés</Link>
        </div>
      </section>

      <div className="chart-grid">
        <BarChart title="Tu avance por curso" items={dashboard.courseBars} suffix="%" />
        <ColumnChart title="Tu actividad de 14 días" items={dashboard.activity} />
      </div>
      {dashboard.scores.length ? <BarChart title="Tus notas de examen" items={dashboard.scores} suffix="%" /> : null}

      <section className="cards-3">
        {cards.map((item) => (
          <Link key={item.id} href={`/app/cursos/${item.course.slug}`} className="card" style={{ padding: 18 }}>
            <h2 style={{ marginTop: 0 }}>{item.course.title}</h2>
            <p className="muted">{item.progress}% completado</p>
            <div style={{ height: 8, background: 'var(--line)', borderRadius: 99 }}>
              <div style={{ width: `${item.progress}%`, height: 8, background: 'var(--brand)', borderRadius: 99 }} />
            </div>
          </Link>
        ))}
      </section>

      <section className="card" style={{ padding: 18 }}>
        <h2>Avisos</h2>
        {announcements.map((item) => (
          <article key={item.id} style={{ marginBottom: 12 }}>
            <strong>{item.title}</strong>
            <p className="muted">{item.body}</p>
          </article>
        ))}
      </section>

      <section className="card" style={{ padding: 18 }}>
        <h2>Exámenes abiertos</h2>
        {exams.map((exam) => (
          <p key={exam.id}><Link href={`/app/examenes/${exam.id}`}>{exam.title} · {exam.course.title}</Link></p>
        ))}
      </section>
    </main>
  );
}
