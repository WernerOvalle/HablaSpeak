import { prisma } from '@/lib/prisma';

export default async function AdminHome() {
  const [students, courses, leads, exams, attempts] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.course.count(),
    prisma.lead.count(),
    prisma.exam.count(),
    prisma.examAttempt.count(),
  ]);

  const cards = [
    ['Alumnos', students],
    ['Cursos', courses],
    ['Asesorías', leads],
    ['Exámenes', exams],
    ['Intentos', attempts],
  ];

  return (
    <div className="cards-3">
      {cards.map(([label, value]) => (
        <article key={String(label)} className="card" style={{ padding: 18 }}>
          <p className="muted">{label}</p>
          <strong style={{ fontSize: 36 }}>{value}</strong>
        </article>
      ))}
    </div>
  );
}
