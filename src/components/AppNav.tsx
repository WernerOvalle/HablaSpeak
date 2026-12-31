'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { href: '/app', label: 'Inicio' },
  { href: '/app/cursos', label: 'Cursos' },
  { href: '/app/examenes', label: 'Exámenes' },
  { href: '/app/tutor', label: 'Tutor' },
  { href: '/app/progreso', label: 'Progreso' },
];

export function AppNav({ name, admin }: { name: string; admin: boolean }) {
  const pathname = usePathname();

  return (
    <>
      <header className="shell" style={{ display: 'flex', justifyContent: 'space-between', gap: 12, alignItems: 'center', padding: '16px 0', flexWrap: 'wrap' }}>
        <Link href="/app" className="display" style={{ fontSize: 24, fontWeight: 700 }}>HablaCampus</Link>
        <nav className="desktop-only" style={{ gap: 8, alignItems: 'center' }}>
          {links.map((link) => (
            <Link key={link.href} href={link.href} className="btn btn-ghost">{link.label}</Link>
          ))}
          <Link href="/app/club" className="btn btn-ghost">Club</Link>
          <Link href="/app/practica" className="btn btn-ghost">Práctica</Link>
          <Link href="/app/perfil" className="btn btn-ghost">Perfil</Link>
          {admin ? <Link href="/admin" className="btn btn-accent">Admin</Link> : null}
          <ThemeToggle />
          <button className="btn btn-ghost" type="button" onClick={() => signOut({ callbackUrl: `${window.location.origin}/` })}>Salir</button>
        </nav>
        <span className="sr-only">{name}</span>
      </header>
      <div className="shell mobile-actions">
        <Link href="/app/club" className="btn btn-ghost">Club</Link>
        <Link href="/app/practica" className="btn btn-ghost">Práctica</Link>
        <Link href="/app/perfil" className="btn btn-ghost">Perfil</Link>
        {admin ? <Link href="/admin" className="btn btn-accent">Admin</Link> : null}
        <ThemeToggle />
        <button className="btn btn-ghost" type="button" onClick={() => signOut({ callbackUrl: `${window.location.origin}/` })}>Salir</button>
      </div>
      <nav className="bottom-nav" aria-label="Navegación del alumno">
        {links.map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? 'active' : ''}>
            {link.label}
          </Link>
        ))}
      </nav>
    </>
  );
}
