'use client';

import { FormEvent, useState } from 'react';
import { getSession, signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { PublicHeader } from '@/components/PublicHeader';
import { notifyError, notifyOk } from '@/lib/notify';
import { Suspense } from 'react';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [needsOtp, setNeedsOtp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function finishLogin() {
    notifyOk('Sesión iniciada');
    const session = await getSession();
    const fallback = session?.user?.role === 'ADMIN' ? '/admin' : '/app';
    const next = params.get('next');
    const safeNext = next && /^\/[A-Za-z0-9/_-]*$/.test(next) && !next.startsWith('//') ? next : null;
    if (safeNext?.startsWith('/admin') && session?.user?.role !== 'ADMIN') {
      router.push('/app');
    } else {
      router.push(safeNext || fallback);
    }
    router.refresh();
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const nextEmail = String(form.get('email') || email);
    const nextPassword = String(form.get('password') || password);
    const otp = String(form.get('otp') || '');
    setEmail(nextEmail);
    setPassword(nextPassword);
    const result = await signIn('credentials', {
      email: nextEmail,
      password: nextPassword,
      otp,
      redirect: false,
    });
    setLoading(false);
    if (result?.error === 'MEMBERSHIP_INACTIVE') {
      const message = 'Tu membresía está inactiva. Pide a administración que la active.';
      setError(message);
      notifyError('Membresía inactiva', message);
      return;
    }
    if (result?.error === 'OTP_REQUIRED') {
      setNeedsOtp(true);
      const message = 'Esta cuenta pide el código de 6 dígitos de tu app de autenticación.';
      setError(message);
      notifyError('Código OTP', message);
      return;
    }
    if (result?.error === 'OTP_INVALID') {
      setNeedsOtp(true);
      const message = 'El código OTP no es válido.';
      setError(message);
      notifyError('No se pudo entrar', message);
      return;
    }
    if (!result?.ok) {
      const message = needsOtp ? 'No se pudo entrar. Revisa el código e inténtalo de nuevo.' : 'Correo o contraseña incorrectos.';
      setError(message);
      notifyError('No se pudo entrar', message);
      return;
    }
    await finishLogin();
  }

  return (
    <main>
      <PublicHeader />
      <section className="shell" style={{ maxWidth: 480, paddingBottom: 48 }}>
        <h1>Entrar al campus</h1>
        <p className="muted">Entra con el usuario y la contraseña que te dio tu academia.</p>
        {params.get('membresia') === 'pendiente' ? <p>Tu solicitud quedó registrada. Administración debe activar tu membresía antes de entrar.</p> : null}
        <form className="card" onSubmit={onSubmit} style={{ padding: 20, display: 'grid', gap: 12 }}>
          <label><span className="label">Usuario</span><input className="field" name="email" type="email" autoComplete="username" required defaultValue={email} /></label>
          <label><span className="label">Contraseña</span><input className="field" name="password" type="password" required defaultValue={password} /></label>
          {needsOtp ? (
            <label><span className="label">Código OTP</span><input className="field" name="otp" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required /></label>
          ) : null}
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? 'Entrando…' : needsOtp ? 'Confirmar código' : 'Entrar'}</button>
          {error ? <p style={{ color: 'var(--danger)' }}>{error}</p> : null}
        </form>
        <p style={{ marginTop: 16 }}>Si aún no tienes usuario, pídelo a tu academia. <Link href="/asesoria"><strong>Pedir información</strong></Link></p>
      </section>
    </main>
  );
}

export default function LoginPage() {
  return (
    <Suspense>
      <LoginForm />
    </Suspense>
  );
}
