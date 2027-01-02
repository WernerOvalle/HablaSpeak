'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { CampusMenu } from './CampusMenu';
import { ThemeToggle } from './ThemeToggle';

const links = [
  { href: '/app', label: 'Inicio' },
  { href: '/app/niveles', label: 'Catálogo' },
  { href: '/app/cursos', label: 'Cursos' },
  { href: '/app/examenes', label: 'Exámenes' },
  { href: '/app/tutor', label: 'Tutor' },
  { href: '/app/progreso', label: 'Progreso' },
  { href: '/app/club', label: 'Club' },
  { href: '/app/practica', label: 'Práctica' },
  { href: '/app/notas', label: 'Notas' },
  { href: '/app/perfil', label: 'Perfil' },
];

export function AppNav({ name, admin }: { name: string; admin: boolean }) {
  const pathname = usePathname();
  const menuItems = [
    { href: '/app', label: 'Inicio', group: 'Aprender' },
    { href: '/app/niveles', label: 'Catálogo', group: 'Aprender' },
    { href: '/app/cursos', label: 'Cursos', group: 'Aprender' },
    { href: '/app/examenes', label: 'Exámenes', group: 'Aprender' },
    { href: '/app/tutor', label: 'Tutor', group: 'Aprender' },
    { href: '/app/practica', label: 'Práctica', group: 'Aprender' },
    { href: '/app/progreso', label: 'Progreso', group: 'Campus' },
    { href: '/app/club', label: 'Club', group: 'Campus' },
    ...(admin ? [] : [{ href: '/app/notas', label: 'Notas', group: 'Campus' }]),
    { href: '/app/perfil', label: 'Perfil', group: 'Campus' },
    ...(admin ? [{ href: '/admin', label: 'Admin', accent: true, group: 'Cuenta' }] : []),
    { label: 'Salir', group: 'Cuenta', onClick: () => signOut({ callbackUrl: `${window.location.origin}/` }) },
  ];

  return (
    <header className="shell campus-header">
      <Link href="/app" className="display" style={{ fontSize: 24, fontWeight: 700 }}>HablaCampus</Link>
      <nav className="desktop-only" style={{ gap: 8, alignItems: 'center' }}>
        {links.filter((link) => !(admin && link.href === '/app/notas')).map((link) => (
          <Link key={link.href} href={link.href} className={pathname === link.href ? 'btn btn-primary' : 'btn btn-ghost'}>{link.label}</Link>
        ))}
        {admin ? <Link href="/admin" className="btn btn-accent">Admin</Link> : null}
        <ThemeToggle />
        <button className="btn btn-ghost" type="button" onClick={() => signOut({ callbackUrl: `${window.location.origin}/` })}>Salir</button>
      </nav>
      <CampusMenu items={menuItems} label="Navegación del alumno" greeting={`Hola, ${name}`} />
      <span className="sr-only">{name}</span>
    </header>
  );
}
