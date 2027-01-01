import { prisma } from '@/lib/prisma';
import { courseProgress } from '@/lib/progress';
import { membershipLabel } from '@/lib/access';
import { BarChart } from '@/components/CampusCharts';

export default async function AdminProgressPage() {
  const students = await prisma.user.findMany({
    where: { role: 'STUDENT' },
    orderBy: { name: 'asc' },
    select: {
      id: true,
      name: true,
      email: true,
      active: true,
      lastSeenAt: true,
      enrollments: {
        where: { course: { published: true } },
        include: { course: { select: { id: true, title: true } } },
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
      progress: await courseProgress(student.id, item.course.id),
    })));
    const average = courses.length
      ? Math.round(courses.reduce((sum, item) => sum + item.progress, 0) / courses.length)
      : 0;
    return { ...student, courses, average };
  }));

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <div>
        <h2 style={{ marginBottom: 6 }}>Progreso de alumnos</h2>
        <p className="muted">Avance por curso, último examen y membresía de cada estudiante.</p>
      </div>
      {rows.length === 0 ? <p className="muted">Todavía no hay alumnos.</p> : (
        <BarChart
          title="Avance medio por alumno"
          items={rows.map((student) => ({ label: student.name, value: student.average }))}
          suffix="%"
        />
      )}
      {rows.map((student) => (
        <article key={student.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
          <div>
            <strong>{student.name}</strong>
            <p className="muted">{student.email} · {membershipLabel(student.active)} · avance medio {student.average}%</p>
            <p className="muted">Última entrada: {student.lastSeenAt.toLocaleString('es-GT')}</p>
          </div>
          {student.courses.length === 0 ? <p className="muted">Sin cursos asignados.</p> : null}
          {student.courses.map((course) => (
            <div key={course.title}>
              <p style={{ margin: '0 0 6px' }}>{course.title}: {course.progress}%</p>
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
    </div>
  );
}
