'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { notifyError, notifyOk } from '@/lib/notify';

type Setup = { secret: string; otpauth: string; qrSvg: string };

export function OtpForm({ enabled }: { enabled: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [setup, setSetup] = useState<Setup | null>(null);

  async function post(body: Record<string, string>) {
    const res = await fetch('/api/account/otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'No se pudo actualizar el código OTP.');
    return data;
  }

  async function onSetup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      const data = await post({ action: 'setup', password: String(form.get('password') || '') });
      setSetup({ secret: data.secret, otpauth: data.otpauth, qrSvg: data.qrSvg });
    } catch (error) {
      notifyError('No se pudo preparar el código OTP', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function onConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    try {
      await post({ action: 'confirm', code: String(form.get('code') || '') });
      setSetup(null);
      notifyOk('Código OTP activado');
      router.refresh();
    } catch (error) {
      notifyError('No se pudo activar el código OTP', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function onCancel() {
    setBusy(true);
    try {
      await post({ action: 'cancel' });
      setSetup(null);
    } catch (error) {
      notifyError('No se pudo cancelar', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  async function onDisable(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    setBusy(true);
    try {
      await post({
        action: 'disable',
        password: String(form.get('password') || ''),
        code: String(form.get('code') || ''),
      });
      formEl.reset();
      notifyOk('Código OTP desactivado');
      router.refresh();
    } catch (error) {
      notifyError('No se pudo desactivar el código OTP', error instanceof Error ? error.message : 'Error');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section style={{ display: 'grid', gap: 8, marginTop: 16 }}>
      <h2>Código OTP</h2>
      <p className="muted">
        El acceso empieza solo con contraseña. Si quieres, puedes pedir también un código de 6 dígitos de una app de autenticación. Puedes desactivarlo cuando quieras.
      </p>
      {enabled ? (
        <form onSubmit={onDisable} style={{ display: 'grid', gap: 8 }}>
          <p>El código OTP está activo en esta cuenta.</p>
          <label><span className="label">Contraseña actual</span><input className="field" name="password" type="password" autoComplete="current-password" required /></label>
          <label><span className="label">Código actual</span><input className="field" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
          <button className="btn btn-ghost" disabled={busy} type="submit">{busy ? 'Guardando…' : 'Desactivar código OTP'}</button>
        </form>
      ) : setup ? (
        <div style={{ display: 'grid', gap: 8 }}>
          <p>Escanea este código con tu app de autenticación o escribe la clave a mano. Luego confirma con el código de 6 dígitos.</p>
          <img
            alt="Código QR para activar OTP"
            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(setup.qrSvg)}`}
            width={220}
            height={220}
            style={{ background: '#fff', borderRadius: 12 }}
          />
          <p><strong>Clave:</strong> <code>{setup.secret}</code></p>
          <form onSubmit={onConfirm} style={{ display: 'grid', gap: 8 }}>
            <label><span className="label">Código de 6 dígitos</span><input className="field" name="code" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
            <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Confirmando…' : 'Activar código OTP'}</button>
          </form>
          <button className="btn btn-ghost" disabled={busy} type="button" onClick={onCancel}>Cancelar</button>
        </div>
      ) : (
        <form onSubmit={onSetup} style={{ display: 'grid', gap: 8 }}>
          <label><span className="label">Contraseña actual</span><input className="field" name="password" type="password" autoComplete="current-password" required /></label>
          <button className="btn btn-primary" disabled={busy} type="submit">{busy ? 'Preparando…' : 'Configurar código OTP'}</button>
        </form>
      )}
    </section>
  );
}
