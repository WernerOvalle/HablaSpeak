import { prisma } from '@/lib/prisma';
import { PasswordResetForm, UserAdminForm } from '@/components/AdminForms';
import { MembershipToggle } from '@/components/MembershipToggle';
import { membershipLabel } from '@/lib/access';

export default async function AdminUsersPage() {
  const users = await prisma.user.findMany({
    orderBy: { createdAt: 'desc' },
    select: { id: true, name: true, email: true, role: true, active: true, lastSeenAt: true },
  });
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <UserAdminForm />
      {users.map((user) => (
        <article key={user.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
          <div>
            <strong>{user.name}</strong>
            <p className="muted">{user.email} · {user.role === 'ADMIN' ? 'Administración' : 'Alumno'} · {membershipLabel(user.active)}</p>
            <p className="muted">Última entrada: {user.lastSeenAt.toLocaleString('es-GT')}</p>
          </div>
          {user.role === 'STUDENT' ? (
            <>
              <MembershipToggle userId={user.id} active={user.active} />
              <PasswordResetForm userId={user.id} studentName={user.name} />
            </>
          ) : null}
        </article>
      ))}
    </div>
  );
}
