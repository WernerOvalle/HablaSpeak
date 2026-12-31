'use client';

import { FormEvent, useState } from 'react';
import { signIn } from 'next-auth/react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { PublicHeader } from '@/components/PublicHeader';
import { Suspense } from 'react';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const form = new FormData(event.currentTarget);
    const result = await signIn('credentials', {
      email: String(form.get('email') || ''),
      password: String(form.get('password') || ''),
      redirect: false,
    });
    setLoading(false);
    if (!result?.ok) {
      setError('Correo o contraseña incorrectos, o la cuenta está pausada.');
      return;
    }
    const next = params.get('next');
    router.push(next && next.startsWith('/') ? next : '/app');
    router.refresh();
  }

  return (
    <main>
      <PublicHeader />
      <section className="shell" style={{ maxWidth: 480, paddingBottom: 48 }}>
        <h1>Entrar al campus</h1>
        <p className="muted">Entra con el correo y la contraseña de tu academia.</p>
        <form className="card" onSubmit={onSubmit} style={{ padding: 20, display: 'grid', gap: 12 }}>
          <label><span className="label">Correo</span><input className="field" name="email" type="email" required /></label>
          <label><span className="label">Contraseña</span><input className="field" name="password" type="password" required /></label>
          <button className="btn btn-primary" disabled={loading} type="submit">{loading ? 'Entrando…' : 'Entrar'}</button>
          {error ? <p style={{ color: 'var(--danger)' }}>{error}</p> : null}
        </form>
        <p style={{ marginTop: 16 }}>¿Primera vez? <Link href="/register"><strong>Crear cuenta de prueba</strong></Link></p>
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
