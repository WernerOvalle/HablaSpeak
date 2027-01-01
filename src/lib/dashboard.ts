import { prisma } from './prisma';
import { courseProgress } from './progress';
import { normalizeLevel } from './levels';
import { listLevelNames } from './level-catalog';

function dayKey(date: Date) {
  return date.toISOString().slice(0, 10);
}

function lastDays(count: number) {
  return Array.from({ length: count }, (_, index) => {
    const date = new Date();
    date.setHours(12, 0, 0, 0);
    date.setDate(date.getDate() - (count - 1 - index));
    return date;
  });
}

function shortLabel(date: Date) {
  return date.toLocaleDateString('es-GT', { day: 'numeric', month: 'short' });
}

export async function adminDashboard() {
  const days = lastDays(14);
  const start = days[0];
  const levelNames = await listLevelNames();
  const [students, activeStudents, studentLevels, courses, leads, exams, attempts, passed, certificates, progressRows, attemptRows, tutorRows] = await Promise.all([
    prisma.user.count({ where: { role: 'STUDENT' } }),
    prisma.user.count({ where: { role: 'STUDENT', active: true } }),
    prisma.user.findMany({ where: { role: 'STUDENT' }, select: { level: true } }),
    prisma.course.findMany({ where: { published: true }, orderBy: { sortOrder: 'asc' }, select: { id: true, title: true, level: true } }),
    prisma.lead.count(),
    prisma.exam.count(),
    prisma.examAttempt.count(),
    prisma.examAttempt.count({ where: { passed: true } }),
    prisma.certificate.count(),
    prisma.contentProgress.findMany({ where: { completedAt: { gte: start } }, select: { completedAt: true } }),
    prisma.examAttempt.findMany({ where: { createdAt: { gte: start } }, select: { createdAt: true } }),
    prisma.tutorMessage.findMany({ where: { createdAt: { gte: start }, role: 'user' }, select: { createdAt: true } }),
  ]);

  const courseBars = await Promise.all(courses.map(async (course) => {
    const enrollments = await prisma.enrollment.findMany({
      where: { courseId: course.id, user: { role: 'STUDENT' } },
      select: { userId: true },
    });
    if (!enrollments.length) return { label: `${normalizeLevel(course.level, levelNames)} · ${course.title}`, value: 0 };
    const values = await Promise.all(enrollments.map((item) => courseProgress(item.userId, course.id)));
    const average = Math.round(values.reduce((sum, value) => sum + value, 0) / values.length);
    return { label: `${normalizeLevel(course.level, levelNames)} · ${course.title}`, value: average };
  }));

  const levelBars = levelNames.map((level) => ({
    label: level,
    value: studentLevels.filter((student) => normalizeLevel(student.level, levelNames) === level).length,
  }));

  const activity = days.map((date) => {
    const key = dayKey(date);
    const lessons = progressRows.filter((item) => dayKey(item.completedAt) === key).length;
    const examCount = attemptRows.filter((item) => dayKey(item.createdAt) === key).length;
    const tutor = tutorRows.filter((item) => dayKey(item.createdAt) === key).length;
    return { label: shortLabel(date), value: lessons + examCount + tutor };
  });

  return {
    students,
    activeStudents,
    inactiveStudents: Math.max(0, students - activeStudents),
    courses: courses.length,
    leads,
    exams,
    attempts,
    passed,
    failed: Math.max(0, attempts - passed),
    certificates,
    courseBars,
    levelBars,
    activity,
  };
}

export async function studentDashboard(userId: string) {
  const days = lastDays(14);
  const start = days[0];
  const levelNames = await listLevelNames();
  const [enrollments, attempts, progressRows, tutorRows, practiceRows] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId, course: { published: true } },
      include: { course: { select: { id: true, title: true, slug: true, level: true } } },
      orderBy: { createdAt: 'asc' },
    }),
    prisma.examAttempt.findMany({
      where: { userId },
      include: { exam: { select: { title: true } } },
      orderBy: { createdAt: 'asc' },
      take: 8,
    }),
    prisma.contentProgress.findMany({ where: { userId, completedAt: { gte: start } }, select: { completedAt: true } }),
    prisma.tutorMessage.findMany({ where: { userId, createdAt: { gte: start }, role: 'user' }, select: { createdAt: true } }),
    prisma.practiceSession.findMany({ where: { userId, createdAt: { gte: start } }, select: { createdAt: true } }),
  ]);

  const courseBars = await Promise.all(enrollments.map(async (item) => ({
    label: `${normalizeLevel(item.course.level, levelNames)} · ${item.course.title}`,
    value: await courseProgress(userId, item.course.id),
    slug: item.course.slug,
  })));

  const activity = days.map((date) => {
    const key = dayKey(date);
    const lessons = progressRows.filter((item) => dayKey(item.completedAt) === key).length;
    const tutor = tutorRows.filter((item) => dayKey(item.createdAt) === key).length;
    const practice = practiceRows.filter((item) => dayKey(item.createdAt) === key).length;
    return { label: shortLabel(date), value: lessons + tutor + practice };
  });

  const scores = attempts.map((item) => ({
    label: item.exam.title.replace('Examen ', ''),
    value: item.score,
  }));

  const average = courseBars.length
    ? Math.round(courseBars.reduce((sum, item) => sum + item.value, 0) / courseBars.length)
    : 0;

  return { courseBars, activity, scores, average, attempts: attempts.length };
}
