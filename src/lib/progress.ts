import { prisma } from './prisma';

export async function courseProgress(userId: string, courseId: string) {
  const contents = await prisma.content.findMany({
    where: { module: { courseId } },
    select: { id: true },
  });
  if (!contents.length) return 0;
  const done = await prisma.contentProgress.count({
    where: { userId, contentId: { in: contents.map((item) => item.id) } },
  });
  return Math.round((done / contents.length) * 100);
}
