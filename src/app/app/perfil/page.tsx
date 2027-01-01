import { getCurrentUser } from '@/lib/session';
import { membershipLabel } from '@/lib/access';
import { PasswordForm } from '@/components/PasswordForm';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <main className="card" style={{ padding: 20 }}>
      <h1>Perfil</h1>
      <p><strong>{user.name}</strong></p>
      <p>{user.email}</p>
      <p>{membershipLabel(user.active)}</p>
      <p>{user.modality === 'ONLINE' ? 'Modalidad en línea' : 'Modalidad presencial'}</p>
      <p>{user.branch?.name || 'Sin sede asignada'}</p>
      <p className="muted">La membresía la activa o desactiva administración. Tú puedes cambiar tu contraseña.</p>
      <PasswordForm />
    </main>
  );
}
