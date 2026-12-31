import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const logs = await prisma.auditLog.findMany({ orderBy: { createdAt: 'desc' }, take: 80 });
  return NextResponse.json({ logs });
}
