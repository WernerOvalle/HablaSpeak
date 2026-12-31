import { prisma } from '@/lib/prisma';

export default async function ClubPage() {
  const sessions = await prisma.clubSession.findMany({ orderBy: { startsAt: 'asc' } });
  return (
    <main>
      <h1>Club de conversación</h1>
      <p className="muted">Sesiones en vivo para ganar fluidez fuera de la clase regular.</p>
      <div style={{ display: 'grid', gap: 12 }}>
        {sessions.map((session) => (
          <article key={session.id} className="card" style={{ padding: 16 }}>
            <h2 style={{ marginTop: 0 }}>{session.title}</h2>
            <p>Coach: {session.coach}</p>
            <p>{session.startsAt.toLocaleString('es-GT')} · {session.modality === 'ONLINE' ? 'En línea' : 'Presencial'} · {session.seats} cupos</p>
            {session.joinUrl ? <a className="btn btn-primary" href={session.joinUrl} target="_blank" rel="noopener noreferrer">Unirme</a> : null}
          </article>
        ))}
      </div>
    </main>
  );
}
