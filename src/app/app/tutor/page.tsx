import { getCurrentUser } from '@/lib/session';
import { prisma } from '@/lib/prisma';
import { TutorChat } from '@/components/TutorChat';

export default async function TutorPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  const messages = await prisma.tutorMessage.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: 'asc' },
    take: 30,
  });

  return (
    <main>
      <h1>Tutor personal</h1>
      <p className="muted">Habla o escribe. El tutor lee el temario de tu academia, tu progreso y tus exámenes. No reemplaza a tu coach.</p>
      <TutorChat initial={messages.map((item) => ({ role: item.role, content: item.content }))} />
    </main>
  );
}
