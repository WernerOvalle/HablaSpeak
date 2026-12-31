'use client';

import { FormEvent, useState } from 'react';

export function PasswordForm() {
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    setMessage('');
    const res = await fetch('/api/account/password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        currentPassword: form.get('currentPassword'),
        newPassword: form.get('newPassword'),
        confirmPassword: form.get('confirmPassword'),
      }),
    });
    const data = await res.json().catch(() => ({}));
    setBusy(false);
    if (!res.ok) {
      setMessage(data.error || 'No se pudo cambiar la contraseña.');
      return;
    }
    formEl.reset();
    setMessage('Contraseña actualizada.');
  }

  return (
    <form onSubmit={onSubmit} style={{ display: 'grid', gap: 8, marginTop: 16 }}>
      <h2>Cambiar contraseña</h2>
      <label><span className="label">Contraseña actual</span><input className="field" name="currentPassword" type="password" autoComplete="current-password" required /></label>
      <label><span className="label">Contraseña nueva</span><input className="field" name="newPassword" type="password" autoComplete="new-password" required minLength={10} /></label>
      <label><span className="label">Confirmar contraseña</span><input className="field" name="confirmPassword" type="password" autoComplete="new-password" required minLength={10} /></label>
      <p className="muted">Mínimo 10 caracteres, con mayúscula, minúscula y número.</p>
      <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Guardando…' : 'Guardar contraseña'}</button>
      {message ? <p>{message}</p> : null}
    </form>
  );
}
