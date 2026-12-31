import { prisma } from '@/lib/prisma';
import { courseProgress } from '@/lib/progress';
import type { LlmTool } from '@/lib/llm';

export const tutorTools: LlmTool[] = [
  {
    type: 'function',
    function: {
      name: 'list_courses',
      description: 'Lista los cursos publicados del campus, con nivel y cantidad de módulos.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_course_syllabus',
      description: 'Devuelve el temario de un curso: módulos, metas y títulos de contenido.',
      parameters: {
        type: 'object',
        properties: {
          course: { type: 'string', description: 'Título o slug del curso, por ejemplo ingles-call-center' },
        },
        required: ['course'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_my_progress',
      description: 'Devuelve el progreso del alumno actual en cada curso, su racha y los últimos exámenes.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_open_exams',
      description: 'Lista los exámenes publicados y si el alumno ya los aprobó.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
  {
    type: 'function',
    function: {
      name: 'suggest_next_lesson',
      description: 'Sugiere la siguiente lección pendiente del alumno.',
      parameters: { type: 'object', properties: {}, additionalProperties: false },
    },
  },
];

function cleanCourseQuery(value: unknown) {
  if (typeof value !== 'string') return '';
  return value.replace(/\s+/g, ' ').trim().slice(0, 80);
}

export function parseToolArgs(raw: string) {
  if (!raw || raw.length > 500) return {};
  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed as Record<string, unknown> : {};
  } catch {
    return {};
  }
}

async function findCourse(query: string) {
  const courses = await prisma.course.findMany({
    where: { published: true },
    select: { id: true, slug: true, title: true },
  });
  const needle = query.toLowerCase();
  return courses.find((course) => course.slug === needle || course.title.toLowerCase() === needle)
    || courses.find((course) => course.slug.includes(needle) || course.title.toLowerCase().includes(needle))
    || null;
}

export async function executeTutorTool(userId: string, name: string, args: Record<string, unknown>) {
  if (name === 'list_courses') {
    const courses = await prisma.course.findMany({
      where: { published: true },
      orderBy: { sortOrder: 'asc' },
      include: { modules: { select: { id: true } } },
    });
    return courses.map((course) => ({
      slug: course.slug,
      title: course.title,
      level: course.level,
      modules: course.modules.length,
      summary: course.summary,
    }));
  }

  if (name === 'get_course_syllabus') {
    const query = cleanCourseQuery(args.course);
    if (!query) return { error: 'Indica el curso.' };
    const course = await findCourse(query);
    if (!course) return { error: 'No encontré ese curso.' };
    const full = await prisma.course.findUnique({
      where: { id: course.id },
      include: {
        modules: {
          orderBy: { sortOrder: 'asc' },
          include: { contents: { orderBy: { sortOrder: 'asc' }, select: { title: true, kind: true } } },
        },
      },
    });
    return {
      title: full?.title,
      modules: full?.modules.map((mod) => ({
        title: mod.title,
        goal: mod.goal,
        contents: mod.contents.map((content) => content.title),
      })),
    };
  }

  if (name === 'get_my_progress') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { streakCurrent: true, name: true },
    });
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: { course: { select: { id: true, title: true, slug: true } } },
    });
    const courses = await Promise.all(enrollments.map(async (item) => ({
      title: item.course.title,
      slug: item.course.slug,
      progress: await courseProgress(userId, item.course.id),
    })));
    const attempts = await prisma.examAttempt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      include: { exam: { select: { title: true } } },
    });
    return {
      student: user?.name,
      streak: user?.streakCurrent ?? 0,
      courses,
      recentExams: attempts.map((item) => ({ title: item.exam.title, score: item.score, passed: item.passed })),
    };
  }

  if (name === 'get_open_exams') {
    const exams = await prisma.exam.findMany({
      where: { status: 'PUBLISHED' },
      include: { course: { select: { title: true } } },
      orderBy: { createdAt: 'asc' },
    });
    const passed = await prisma.examAttempt.findMany({
      where: { userId, passed: true },
      select: { examId: true },
    });
    const passedIds = new Set(passed.map((item) => item.examId));
    return exams.map((exam) => ({
      title: exam.title,
      course: exam.course.title,
      passed: passedIds.has(exam.id),
    }));
  }

  if (name === 'suggest_next_lesson') {
    const done = await prisma.contentProgress.findMany({
      where: { userId },
      select: { contentId: true },
    });
    const doneIds = new Set(done.map((item) => item.contentId));
    const courses = await prisma.course.findMany({
      where: { published: true },
      orderBy: { sortOrder: 'asc' },
      include: {
        modules: {
          orderBy: { sortOrder: 'asc' },
          include: { contents: { orderBy: { sortOrder: 'asc' } } },
        },
      },
    });
    for (const course of courses) {
      for (const mod of course.modules) {
        const pending = mod.contents.find((content) => !doneIds.has(content.id));
        if (pending) {
          return {
            course: course.title,
            module: mod.title,
            lesson: pending.title,
            goal: mod.goal,
          };
        }
      }
    }
    return { message: 'El alumno ya completó las lecciones publicadas.' };
  }

  return { error: 'Herramienta no disponible.' };
}
