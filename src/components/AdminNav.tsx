'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { CampusMenu } from './CampusMenu';

const links = [
  ['/admin', 'Resumen'],
  ['/admin/cursos', 'Cursos'],
  ['/admin/examenes', 'Exámenes'],
  ['/admin/usuarios', 'Usuarios'],
  ['/admin/leads', 'Asesorías'],
  ['/admin/anuncios', 'Avisos'],
  ['/admin/auditoria', 'Auditoría'],
] as const;

export function AdminNav() {
  const pathname = usePathname();

  return (
    <>
      <nav className="desktop-only admin-nav">
        {links.map(([href, label]) => (
          <Link key={href} href={href} className={pathname === href ? 'btn btn-primary' : 'btn btn-ghost'}>{label}</Link>
        ))}
        <Link href="/app" className="btn btn-accent">Ver campus</Link>
        <button
          className="btn btn-ghost"
          type="button"
          onClick={() => signOut({ callbackUrl: `${window.location.origin}/` })}
        >
          Salir
        </button>
      </nav>
      <div className="admin-mobile-bar">
        <CampusMenu
          label="Menú de administración"
          items={[
            ...links.map(([href, label]) => ({ href, label })),
            { href: '/app', label: 'Ver campus', accent: true },
            { label: 'Salir', onClick: () => signOut({ callbackUrl: `${window.location.origin}/` }) },
          ]}
        />
      </div>
    </>
  );
}
