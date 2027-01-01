import Link from 'next/link';

const links = [
  ['/admin', 'Resumen'],
  ['/admin/cursos', 'Cursos'],
  ['/admin/examenes', 'Exámenes'],
  ['/admin/usuarios', 'Usuarios'],
  ['/admin/leads', 'Asesorías'],
  ['/admin/anuncios', 'Avisos'],
  ['/admin/auditoria', 'Auditoría'],
];

export function AdminNav() {
  return (
    <nav style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
      {links.map(([href, label]) => (
        <Link key={href} href={href} className="btn btn-ghost">{label}</Link>
      ))}
      <Link href="/app" className="btn btn-primary">Ver campus</Link>
    </nav>
  );
}
