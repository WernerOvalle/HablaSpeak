import { prisma } from '@/lib/prisma';
import { AnnouncementForm } from '@/components/AdminForms';

export default async function AdminAnnouncementsPage() {
  const announcements = await prisma.announcement.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <AnnouncementForm />
      {announcements.map((item) => (
        <article key={item.id} className="card" style={{ padding: 16 }}>
          <strong>{item.title}</strong>
          <p className="muted">{item.body}</p>
        </article>
      ))}
    </div>
  );
}
