import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';
import { cleanText } from '@/lib/security';
import { writeAudit } from '@/lib/audit';
import { listLevels } from '@/lib/level-catalog';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const levels = await listLevels();
  return NextResponse.json({ levels });
}

export async function POST(req: Request) {
  const gate = await guardAdmin(req);
  if (gate.error || !gate.admin) return gate.error;
  const body = await req.json().catch(() => null);
  const name = cleanText(body?.name, 40);
  if (!name) return NextResponse.json({ error: 'Escribe el nombre del nivel.' }, { status: 400 });

  const exists = await prisma.level.findFirst({
    where: { name: { equals: name, mode: 'insensitive' } },
  });
  if (exists) return NextResponse.json({ error: 'Ese nivel ya existe.' }, { status: 409 });

  const last = await prisma.level.aggregate({ _max: { sortOrder: true } });
  const level = await prisma.level.create({
    data: { name, sortOrder: (last._max.sortOrder || 0) + 1 },
  });
  await writeAudit('level.create', level.name, gate.admin.id);
  return NextResponse.json({ level }, { status: 201 });
}
