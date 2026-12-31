import { prisma } from '@/lib/prisma';
import { UserAdminForm } from '@/components/AdminForms';

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <UserAdminForm />
      {users.map((user) => (
        <article key={user.id} className="card" style={{ padding: 16 }}>
          <strong>{user.name}</strong>
          <p className="muted">{user.email} · {user.role} · {user.membership} · {user.active ? 'activo' : 'pausado'}</p>
        </article>
      ))}
    </div>
  );
}
