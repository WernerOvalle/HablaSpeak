import { getCurrentUser } from '@/lib/session';

export default async function ProfilePage() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <main className="card" style={{ padding: 20 }}>
      <h1>Perfil</h1>
      <p><strong>{user.name}</strong></p>
      <p>{user.email}</p>
      <p>{user.modality === 'ONLINE' ? 'Modalidad en línea' : 'Modalidad presencial'}</p>
      <p>{user.branch?.name || 'Sin sede asignada'}</p>
      <p className="muted">Si necesitas cambiar un dato, habla con administración.</p>
    </main>
  );
}
