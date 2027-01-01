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
      description: 'Devuelve el temario de un curso creado por la academia: módulos, metas, títulos y el texto de cada lección.',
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
      name: 'search_lessons',
      description: 'Busca en las lecciones publicadas por la academia. Úsala cuando el alumno pregunte por un tema, una frase, un ejemplo o una duda del curso.',
      parameters: {
        type: 'object',
        properties: {
          query: { type: 'string', description: 'Tema o frase a buscar, por ejemplo apertura de llamada' },
        },
        required: ['query'],
        additionalProperties: false,
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_lesson',
      description: 'Devuelve el texto completo de una lección por su título, para explicar, dar ejemplos y resolver dudas con el contenido de la academia.',
      parameters: {
        type: 'object',
        properties: {
          lesson: { type: 'string', description: 'Título de la lección' },
        },
        required: ['lesson'],
        additionalProperties: false,
      },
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
  return value.replace(/\s+/g, ' ').trim().slice(0, 160);
}

function searchTerms(query: string) {
  const stop = new Set(['para', 'como', 'cual', 'cuál', 'esta', 'este', 'esto', 'pide', 'frase', 'curso', 'academia', 'alumno', 'sobre', 'tiene', 'dime', 'what', 'when', 'with', 'from', 'that', 'this']);
  const words = query.toLowerCase().split(/[^a-záéíóúñü0-9-]+/i).filter((word) => word.length >= 4 && !stop.has(word));
  return [...new Set(words)].slice(0, 6);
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
          include: { contents: { orderBy: { sortOrder: 'asc' }, select: { title: true, kind: true, body: true } } },
        },
      },
    });
    return {
      title: full?.title,
      modules: full?.modules.map((mod) => ({
        title: mod.title,
        goal: mod.goal,
        contents: mod.contents.map((content) => ({
          title: content.title,
          excerpt: content.body.slice(0, 500),
        })),
      })),
    };
  }

  if (name === 'get_my_progress') {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { streakCurrent: true, name: true, level: true },
    });
    const enrollments = await prisma.enrollment.findMany({
      where: { userId },
      include: { course: { select: { id: true, title: true, slug: true, level: true } } },
    });
    const courses = await Promise.all(enrollments.map(async (item) => ({
      title: item.course.title,
      slug: item.course.slug,
      level: item.course.level,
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
      level: user?.level || 'Inicial',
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

  if (name === 'search_lessons') {
    const query = cleanCourseQuery(args.query);
    if (!query) return { error: 'Indica qué tema buscar.' };
    const terms = searchTerms(query);
    const needles = terms.length ? terms : [query];
    const contents = await prisma.content.findMany({
      where: {
        module: { course: { published: true } },
        OR: needles.flatMap((term) => [
          { title: { contains: term, mode: 'insensitive' } },
          { body: { contains: term, mode: 'insensitive' } },
          { module: { title: { contains: term, mode: 'insensitive' } } },
          { module: { course: { title: { contains: term, mode: 'insensitive' } } } },
        ]),
      },
      take: 24,
      include: { module: { include: { course: { select: { title: true } } } } },
    });
    const ranked = contents
      .map((content) => {
        const lessonText = `${content.title} ${content.body} ${content.module.title}`.toLowerCase();
        const courseText = content.module.course.title.toLowerCase();
        const score = needles.reduce((total, term) => {
          if (lessonText.includes(term)) return total + 3;
          if (courseText.includes(term)) return total + 1;
          return total;
        }, 0);
        return { content, score };
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, 4);
    return ranked.map(({ content }) => ({
      course: content.module.course.title,
      module: content.module.title,
      lesson: content.title,
      excerpt: content.body.slice(0, 700),
    }));
  }

  if (name === 'get_lesson') {
    const query = cleanCourseQuery(args.lesson);
    if (!query) return { error: 'Indica la lección.' };
    const content = await prisma.content.findFirst({
      where: {
        module: { course: { published: true } },
        title: { contains: query, mode: 'insensitive' },
      },
      include: { module: { include: { course: { select: { title: true } } } } },
    });
    if (!content) return { error: 'No encontré esa lección.' };
    return {
      course: content.module.course.title,
      module: content.module.title,
      goal: content.module.goal,
      lesson: content.title,
      body: content.body.slice(0, 2500),
      url: content.url,
    };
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
