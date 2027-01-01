import { redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/session';
import { AppNav } from '@/components/AppNav';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const user = await getCurrentUser();
  if (!user) redirect('/login');

  return (
    <div className="mobile-pad">
      <AppNav name={user.name} admin={user.role === 'ADMIN'} />
      <div className="shell" style={{ paddingBottom: 24 }}>{children}</div>
    </div>
  );
}
