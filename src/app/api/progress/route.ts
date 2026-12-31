import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { getCurrentUser } from '@/lib/session';
import { canAccessMembership } from '@/lib/access';
import { assertSameOrigin, rejectCrossOrigin } from '@/lib/security';

export async function POST(req: Request) {
  if (!assertSameOrigin(req)) return rejectCrossOrigin();
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: 'No autorizado' }, { status: 401 });

  const body = await req.json().catch(() => null);
  const contentId = typeof body?.contentId === 'string' ? body.contentId : '';
  const content = await prisma.content.findUnique({
    where: { id: contentId },
    include: { module: { include: { course: true } } },
  });
  if (!content || !canAccessMembership(user, content.module.course.minMembership)) {
    return NextResponse.json({ error: 'Contenido no disponible' }, { status: 404 });
  }

  await prisma.contentProgress.upsert({
    where: { userId_contentId: { userId: user.id, contentId } },
    update: {},
    create: { userId: user.id, contentId },
  });

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: user.id, courseId: content.module.courseId } },
    update: {},
    create: { userId: user.id, courseId: content.module.courseId },
  });

  return NextResponse.json({ ok: true });
}
