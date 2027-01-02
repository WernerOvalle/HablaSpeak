import { prisma } from '@/lib/prisma';
import { PasswordResetForm, UserAdminForm } from '@/components/AdminForms';
import { MembershipToggle } from '@/components/MembershipToggle';
import { LevelSelect } from '@/components/LevelSelect';
import { membershipLabel } from '@/lib/access';
import { groupByLevel, normalizeLevel } from '@/lib/levels';
import { listLevelNames } from '@/lib/level-catalog';
import { OtpAdminDisable } from '@/components/OtpAdminDisable';
import { getCurrentUser } from '@/lib/session';

export default async function AdminUsersPage() {
  const current = await getCurrentUser();
  const [users, levelNames] = await Promise.all([
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: { id: true, name: true, email: true, role: true, active: true, level: true, lastSeenAt: true, totpEnabled: true },
    }),
    listLevelNames(),
  ]);
  const admins = users.filter((user) => user.role === 'ADMIN');
  const students = users.filter((user) => user.role === 'STUDENT');
  const groups = groupByLevel(students, (user) => user.level, levelNames);

  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <UserAdminForm levels={levelNames} />
      {admins.length ? (
        <section className="level-stack">
          <div className="level-head">
            <h2>Administración</h2>
            <span className="chip">{admins.length}</span>
          </div>
          {admins.map((user) => (
            <article key={user.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
              <div>
                <strong>{user.name}</strong>
                <p className="muted">{user.email} · Administración · {membershipLabel(user.active)}</p>
                <p className="muted">Última entrada: {user.lastSeenAt.toLocaleString('es-GT')}</p>
                <p className="muted">{user.totpEnabled ? 'Código OTP activo' : 'Entra solo con contraseña'}</p>
              </div>
              {user.totpEnabled && user.id !== current?.id ? <OtpAdminDisable userId={user.id} userName={user.name} /> : null}
            </article>
          ))}
        </section>
      ) : null}
      {groups.map((group) => (
        <section key={group.level} className="level-stack">
          <div className="level-head">
            <h2>Alumnos · {group.level}</h2>
            <span className="chip">{group.items.length}</span>
          </div>
          {group.items.map((user) => (
            <article key={user.id} className="card" style={{ padding: 16, display: 'grid', gap: 10 }}>
              <div>
                <strong>{user.name}</strong>
                <p className="muted">{user.email} · Alumno · {normalizeLevel(user.level, levelNames)} · {membershipLabel(user.active)}</p>
                <p className="muted">Última entrada: {user.lastSeenAt.toLocaleString('es-GT')}</p>
                <p className="muted">{user.totpEnabled ? 'Código OTP activo' : 'Entra solo con contraseña'}</p>
              </div>
              {user.totpEnabled ? <OtpAdminDisable userId={user.id} userName={user.name} /> : null}
              <LevelSelect userId={user.id} level={normalizeLevel(user.level, levelNames)} studentName={user.name} levels={levelNames} />
              <MembershipToggle userId={user.id} active={user.active} />
              <PasswordResetForm userId={user.id} studentName={user.name} />
            </article>
          ))}
        </section>
      ))}
    </div>
  );
}
