'use client';

import { FormEvent, useState } from 'react';
import { notifyError, notifyOk } from '@/lib/notify';

export function PasswordForm({ otpEnabled = false }: { otpEnabled?: boolean }) {
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    const res = await fetch('/api/account/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: form.get('currentPassword'),
        newPassword: form.get('newPassword'),
        confirmPassword: form.get('confirmPassword'),
        otp: form.get('otp'),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      notifyError('No se pudo cambiar la contraseña', data.error || 'Revisa los datos e inténtalo de nuevo.');
      return;
    }
    formEl.reset();
    notifyOk('Contraseña actualizada');
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, marginTop: 16 }}>
      <h2>Cambiar contraseña</h2>
      <label><span className="label">Contraseña actual</span><input className="field" name="currentPassword" type="password" autoComplete="current-password" required /></label>
      <label><span className="label">Contraseña nueva</span><input className="field" name="newPassword" type="password" autoComplete="new-password" required minLength={10} /></label>
      <label><span className="label">Confirmar contraseña</span><input className="field" name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} /></label>
      {otpEnabled ? <label><span className="label">Código OTP</span><input className="field" name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label> : null}
      <p className="muted">Mínimo 10 caracteres, con mayúscula, minúscula y número.</p>
      <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Guardando…' : 'Guardar contraseña'}</button>
    </form>
  );
}
