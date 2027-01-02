import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { courseProgress } from '@/lib/progress';
import { StreakFlame } from '@/components/StreakFlame';
import { BarChart, ColumnChart } from '@/components/CampusCharts';
import { studentDashboard } from '@/lib/dashboard';
import { groupByLevelPreferred, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';
import { FoldPanel } from '@/components/FoldPanel';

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
  const levelNames = await listLevelNames();
  const studentLevel = normalizeLevel(user.level, levelNames);
  const courseGroups = groupByLevelPreferred(cards, (item) => item.course.level, studentLevel, levelNames);

  return (
    <main className="page-stack">
      <section className="card" style={{ padding: 22 }}>
        <span className="chip">Alumno · {studentLevel}</span>
        <h1 style={{ marginBottom: 6 }}>Hola, {user.name.split(' ')[0]}</h1>
        <p className="muted">{user.branch?.name || 'En línea'} · Nivel {studentLevel}</p>
        <StreakFlame days={user.streakCurrent} />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <Link href="/app/niveles" className="btn btn-primary">Ver catálogo de niveles</Link>
          <Link href="/app/tutor" className="btn btn-ghost">Hablar con mi tutor</Link>
          <Link href="/app/practica" className="btn btn-ghost">Practicar inglés</Link>
        </div>
      </section>

      <div className="chart-grid">
        <BarChart title="Tu avance por curso" items={dashboard.courseBars} suffix="%" />
        <ColumnChart title="Tu actividad de 14 días" items={dashboard.activity} />
      </div>
      {dashboard.scores.length ? <BarChart title="Tus notas de examen" items={dashboard.scores} suffix="%" /> : null}

      {courseGroups.map((group) => (
        <FoldPanel
          key={group.level}
          title={group.level === studentLevel ? `Tu nivel · ${group.level}` : group.level}
          hint={`${group.items.length} curso(s)`}
          open={group.level === studentLevel}
        >
          <div className="cards-3">
            {group.items.map((item) => (
              <Link key={item.id} href={`/app/cursos/${item.course.slug}`} className="card" style={{ padding: 18 }}>
                <span className="chip">{normalizeLevel(item.course.level, levelNames)}</span>
                <h2 style={{ marginTop: 8 }}>{item.course.title}</h2>
                <p className="muted">{item.progress}% completado</p>
                <div style={{ height: 8, background: 'var(--line)', borderRadius: 99 }}>
                  <div style={{ width: `${item.progress}%`, height: 8, background: 'var(--brand)', borderRadius: 99 }} />
                </div>
              </Link>
            ))}
          </div>
        </FoldPanel>
      ))}

      <FoldPanel title="Avisos" hint={`${announcements.length}`} open>
        {announcements.map((item) => (
          <article key={item.id}>
            <strong>{item.title}</strong>
            <p className="muted">{item.body}</p>
          </article>
        ))}
      </FoldPanel>

      <FoldPanel title="Exámenes abiertos" hint={`${exams.length}`}>
        {exams.map((exam) => (
          <p key={exam.id}><Link href={`/app/examenes/${exam.id}`}>{exam.title} · {exam.course.title}</Link></p>
        ))}
      </FoldPanel>
    </main>
  );
}
