import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AdminNav } from '@/components/AdminNav';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');
  if (user.role !== 'ADMIN') redirect('/app');

  return (
    <div className="shell" style={{ padding: '20px 0 40px' }}>
      <h1 className="display">Panel de la academia</h1>
      <AdminNav />
      {children}
    </div>
  );
}
