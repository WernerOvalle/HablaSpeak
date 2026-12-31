import { prisma } from '@/lib/prisma';

export default async function AdminAuditPage() {
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 50 });
  return (
    <div className="card" style={{ padding: 16 }}>
      <h2>Auditoría</h2>
      {logs.map((log) => (
        <p key={log.id}><strong>{log.action}</strong> · {log.detail} · {log.createdAt.toLocaleString('es-GT')}</p>
      ))}
    </div>
  );
}
