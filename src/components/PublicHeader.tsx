import Link from 'next/link';
import { CampusMenu } from './CampusMenu';
import { ThemeToggle } from './ThemeToggle';

export function PublicHeader() {
  return (
    <header className="shell public-header campus-header">
      <Link href="/" className="display" style={{ fontSize: 24, fontWeight: 700 }}>
        HablaCampus
      </Link>
      <nav className="desktop-only public-nav" style={{ gap: 8, alignItems: 'center' }}>
        <Link href="/asesoria" className="btn btn-ghost">Contacto</Link>
        <ThemeToggle />
        <Link href="/login" className="btn btn-primary">Entrar</Link>
      </nav>
      <CampusMenu
        label="Menú público"
        greeting="Inglés para el trabajo"
        items={[
          { href: '/asesoria', label: 'Contacto', group: 'Campus' },
          { href: '/login', label: 'Entrar', group: 'Campus', accent: true },
        ]}
      />
    </header>
  );
}
