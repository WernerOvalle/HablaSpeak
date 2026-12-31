import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { guardAdmin } from '@/lib/admin';

export async function GET() {
  const gate = await guardAdmin();
  if (gate.error) return gate.error;
  const leads = await prisma.lead.findMany({ orderBy: { createdAt: 'desc' }, take: 100 });
  return NextResponse.json({ leads });
}
