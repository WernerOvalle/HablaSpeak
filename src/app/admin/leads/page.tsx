import { prisma } from '@/lib/prisma';

export default async function AdminLeadsPage() {
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' } });
  return (
    <div style={{ display: 'grid', gap: 12 }}>
      <h2>Solicitudes de asesoría</h2>
      {leads.length === 0 ? <p className="muted">Todavía no hay solicitudes.</p> : null}
      {leads.map((lead) => (
        <article key={lead.id} className="card" style={{ padding: 16 }}>
          <strong>{lead.name}</strong>
          <p>{lead.phone} · {lead.email}</p>
          <p className="muted">{lead.city} · {lead.interest}</p>
        </article>
      ))}
    </div>
  );
}
