import { getCurrentUser } from '@/lib/session';
import { PasswordForm } from '@/components/PasswordForm';
import { OtpForm } from '@/components/OtpForm';

export default async function AdminAccountPage() {
  const user = await getCurrentUser();
  if (!user) return null;
  return (
    <main className="card" style={{ padding: 20 }}>
      <h1>Tu cuenta</h1>
      <p><strong>{user.name}</strong></p>
      <p>{user.email}</p>
      <p className="muted">Al inicio entras solo con contraseña. Si quieres, puedes activar un código OTP y desactivarlo después.</p>
      <OtpForm enabled={user.totpEnabled} />
      <PasswordForm otpEnabled={user.totpEnabled} />
    </main>
  );
}
