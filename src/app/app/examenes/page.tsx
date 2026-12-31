import Link from 'next/link';
import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { canAccessMembership } from '@/lib/access';

export default async function ExamsPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const exams = await prisma.exam.findMany({
    where: { status: 'PUBLISHED', course: { published: true } },
    include: { course: true, attempts: { where: { userId: user.id }, orderBy: { createdAt: 'desc' }, take: 1 } },
    orderBy: { createdAt: 'asc' },
  });

  return (
    <main>
      <h1>Exámenes</h1>
      <div style={{ display: 'grid', gap: 12 }}>
        {exams.filter((exam) => canAccessMembership(user, exam.course.minMembership)).map((exam) => (
          <Link key={exam.id} href={`/app/examenes/${exam.id}`} className="card" style={{ padding: 18 }}>
            <h2 style={{ margin: 0 }}>{exam.title}</h2>
            <p className="muted">{exam.course.title} · mínimo {exam.passScore}%</p>
            {exam.attempts[0] ? <p>Último resultado: {exam.attempts[0].score}%</p> : <p>Sin intentos todavía</p>}
          </Link>
        ))}
      </div>
    </main>
  );
}
