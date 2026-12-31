import Link from 'next/link';
import { ThemeToggle } from './ThemeToggle';

export function PublicHeader() {
  return (
    <header className="shell public-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, padding: '18px 0', flexWrap: 'wrap' }}>
      <Link href="/" className="display" style={{ fontSize: 24, fontWeight: 700 }}>
        HablaCampus
      </Link>
      <nav className="public-nav" style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap', justifyContent: 'flex-end' }}>
        <Link href="/precios" className="btn btn-ghost">Membresías</Link>
        <Link href="/asesoria" className="btn btn-ghost">Asesoría</Link>
        <ThemeToggle />
        <Link href="/login" className="btn btn-primary">Entrar</Link>
      </nav>
    </header>
  );
}
