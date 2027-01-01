import { prisma } from './prisma';

export async function writeAudit(action: string, detail: string, actorId?: string | null, ip?: string | null) {
  await prisma.auditLog.create({
    data: {
      action,
      detail: detail.slice(0, 500),
      actorId: actorId || null,
      ip: ip || null,
    },
  });
}
