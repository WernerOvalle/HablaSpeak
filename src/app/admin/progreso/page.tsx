import { prisma } from '@/lib/prisma';
import { courseProgress } from '@/lib/progress';
import { membershipLabel } from '@/lib/access';
import { BarChart } from '@/components/CampusCharts';
import { groupByLevel, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';

export default async function AdminProgressPage() {
  const levelNames = await listLevelNames();
  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      active: true,
      level: true,
      lastSeenAt: true,
      enrollments: {
        where: { course: { published: true } },
        include: { course: { select: { id: true, title: true, level: true } } },
        orderBy: { createdAt: 'asc' },
      },
      attempts: {
        orderBy: { createdAt: 'desc' },
        take: 1,
        include: { exam: { select: { title: true } } },
      },
    },
  });

  const rows = await Promise.all(students.map(async (student) => {
    const courses = await Promise.all(student.enrollments.map(async (item) => ({
      title: item.course.title,
      level: normalizeLevel(item.course.level, levelNames),
      progress: await courseProgress(student.id, item.course.id),
    })));
    const average = courses.length
      ? Math.round(courses.reduce((sum, item) => sum + item.progress, 0) / courses.length)
      : 0;
    return { ...student, level: normalizeLevel(student.level, levelNames), courses, average };
  }));
  const groups = groupByLevel(rows, (student) => student.level, levelNames);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h2 style={{ marginBottom: 6 }}>Progreso de alumnos</h2>
        <p className="muted">Avance por curso, último examen, membresía y nivel de cada estudiante.</p>
      </div>
      {rows.length === 0 ? <p className="muted">Todavía no hay alumnos.</p> : (
        <BarChart
          title="Avance medio por alumno"
          items={rows.map((student) => ({ label: `${student.name} · ${student.level}`, value: student.average }))}
          suffix="%"
        />
      )}
      {groups.map((group) => (
        <section key={group.level} className="level-stack">
          <div className="level-head">
            <h2>Nivel {group.level}</h2>
            <span className="chip">{group.items.length}</span>
          </div>
          {group.items.map((student) => (
            <article key={student.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
              <div>
                <strong>{student.name}</strong>
                <p className="muted">{student.email} · {student.level} · {membershipLabel(student.active)} · avance medio {student.average}%</p>
                <p className="muted">Última entrada: {student.lastSeenAt.toLocaleString('es-GT')}</p>
              </div>
              {student.courses.length === 0 ? <p className="muted">Sin cursos asignados.</p> : null}
              {student.courses.map((course) => (
                <div key={course.title}>
                  <p style={{ margin: '0 0 6px' }}>{course.level} · {course.title}: {course.progress}%</p>
                  <div style={{ height: 8, background: 'var(--line)', borderRadius: 99 }}>
                    <div style={{ width: `${course.progress}%`, height: 8, background: 'var(--brand)', borderRadius: 99 }} />
                  </div>
                </div>
              ))}
              <p className="muted">
                {student.attempts[0]
                  ? `Último examen: ${student.attempts[0].exam.title} · ${student.attempts[0].score}%${student.attempts[0].passed ? ' · aprobado' : ''}`
                  : 'Todavía no ha presentado exámenes.'}
              </p>
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
