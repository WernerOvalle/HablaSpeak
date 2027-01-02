'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { notifyError, notifyOk } from '@/lib/notify';

export function OtpAdminDisable({ userId, userName }: { userId: string; userName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function disable() {
    setBusy(true);
    const res = await fetch(`/api/admin/users/${userId}/otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      notifyError('No se pudo desactivar el código OTP', data.error || 'Inténtalo de nuevo.');
      return;
    }
    notifyOk('Código OTP desactivado', `${userName} volverá a entrar solo con contraseña.`);
    router.refresh();
  }

  return (
    <button className="btn btn-ghost" type="button" onClick={disable} disabled={busy}>
      {busy ? 'Guardando…' : 'Desactivar código OTP'}
    </button>
  );
}
