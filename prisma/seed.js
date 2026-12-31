const { PrismaClient } = require('@prisma/client');
const { randomBytes, scryptSync } = require('crypto');

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const hash = scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function addDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return date;
}

async function main() {
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@hablacampus.demo').toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'CampusAdmin#2026!';
  const studentEmail = (process.env.STUDENT_EMAIL || 'estudiante@hablacampus.demo').toLowerCase();
  const studentPassword = process.env.STUDENT_PASSWORD || 'CampusStudent#2026!';

  await prisma.academy.upsert({
    where: { id: 'academy' },
    update: {},
    create: {
      id: 'academy',
      name: 'HablaCampus',
      tagline: 'Inglés para el trabajo en Centroamérica',
      city: 'Ciudad de Guatemala',
      country: 'Guatemala',
      whatsapp: '+502 0000 0000',
      email: 'hola@hablacampus.demo',
      salesNote: 'Demo comercial. Cambia estos datos antes de vender la plataforma.',
    },
  });

  const branches = [
    ['campus-central', 'Campus Central', 'Ciudad de Guatemala', 'Zona 10, Ciudad de Guatemala', '2256-1000'],
    ['campus-norte', 'Campus Norte', 'Ciudad de Guatemala', 'Zona 17, Ciudad de Guatemala', '2256-1001'],
    ['campus-sur', 'Campus Sur', 'Villa Nueva', 'Villa Nueva, Guatemala', '6631-1002'],
  ];
  for (const [id, name, city, address, phone] of branches) {
    await prisma.branch.upsert({
      where: { id },
      update: { name, city, address, phone },
      create: { id, name, city, address, phone },
    });
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { hashedPassword: hashPassword(adminPassword), role: 'ADMIN', active: true, name: 'Dirección HablaCampus' },
    create: {
      email: adminEmail,
      name: 'Dirección HablaCampus',
      hashedPassword: hashPassword(adminPassword),
      role: 'ADMIN',
      membership: 'GOLD',
      membershipEndsAt: addDays(400),
    },
  });

  const student = await prisma.user.upsert({
    where: { email: studentEmail },
    update: {
      hashedPassword: hashPassword(studentPassword),
      membership: 'GOLD',
      membershipEndsAt: addDays(330),
      active: true,
      branchId: 'campus-central',
      name: 'María López',
    },
    create: {
      email: studentEmail,
      name: 'María López',
      hashedPassword: hashPassword(studentPassword),
      membership: 'GOLD',
      membershipEndsAt: addDays(330),
      modality: 'PRESENCIAL',
      branchId: 'campus-central',
      streakCurrent: 6,
    },
  });

  const courses = [
    {
      slug: 'ingles-desde-cero',
      title: 'Inglés desde cero',
      summary: 'Ruta inicial para hablar con seguridad: saludos, rutina, preguntas y presente simple.',
      level: 'Inicial',
      weeks: 12,
      minMembership: 'TRIAL',
      sortOrder: 1,
      modules: [
        {
          title: 'Primeras conversaciones',
          goal: 'Saludar, presentarte y hacer preguntas simples.',
          contents: [
            ['Saludos de trabajo', 'ARTICLE', null, 'Practica: Hello, my name is María. I am ready to start. Nice to meet you.'],
            ['Video de práctica oral', 'VIDEO', 'https://www.youtube.com/watch?v=0HhKqgCcLDE', 'Mira el video y repite en voz alta las presentaciones.'],
          ],
        },
        {
          title: 'Rutina y presente simple',
          goal: 'Contar tu día de estudio y de trabajo.',
          contents: [
            ['Present simple en la vida diaria', 'ARTICLE', null, 'I study every morning. She works in the afternoon. Do you practice at night?'],
          ],
        },
      ],
      exam: {
        title: 'Examen inicial',
        prompt: 'Choose the correct sentence.',
        options: ['She work every day.', 'She works every day.', 'She working every day.'],
        correct: 'She works every day.',
        explanation: 'En presente simple, la tercera persona lleva -s.',
      },
    },
    {
      slug: 'ingles-call-center',
      title: 'Inglés para call center',
      summary: 'Apertura de llamada, empatía, objeciones y cierre profesional.',
      level: 'Laboral',
      weeks: 10,
      minMembership: 'VIP',
      sortOrder: 2,
      modules: [
        {
          title: 'Apertura de llamada',
          goal: 'Saludar, presentarte y confirmar el motivo.',
          contents: [
            ['Frases de apertura', 'ARTICLE', null, 'Thank you for calling. My name is María. How can I help you today?'],
            ['Guía de Zoom para laboratorio', 'LINK', 'https://zoom.us', 'Usa esta sala de práctica cuando tu coach comparta el enlace real de la sede.'],
          ],
        },
        {
          title: 'Clientes molestos',
          goal: 'Escuchar, resumir y ofrecer un siguiente paso.',
          contents: [
            ['Empatía y resumen', 'ARTICLE', null, 'I am sorry about that. So, if I understand correctly, the internet has been down since this morning.'],
          ],
        },
      ],
      exam: {
        title: 'Examen de apertura',
        prompt: 'What is the best opening line?',
        options: ['What do you want?', 'Thank you for calling. How can I help you today?', 'Call later.'],
        correct: 'Thank you for calling. How can I help you today?',
        explanation: 'La apertura profesional agradece la llamada y ofrece ayuda.',
      },
    },
    {
      slug: 'entrevistas-bilingues',
      title: 'Entrevistas bilingües',
      summary: 'Presentación personal, fortalezas y respuestas para reclutadores de call center.',
      level: 'Laboral',
      weeks: 6,
      minMembership: 'SILVER',
      sortOrder: 3,
      modules: [
        {
          title: 'Tell me about yourself',
          goal: 'Armar una presentación de 30 segundos.',
          contents: [
            ['Estructura de respuesta', 'ARTICLE', null, 'I am a reliable person. I learn fast, and I enjoy helping customers in English.'],
          ],
        },
      ],
      exam: {
        title: 'Examen de entrevista',
        prompt: 'Which answer is more professional?',
        options: ['I need money.', 'I want to grow in a bilingual customer service role.', 'I do not know.'],
        correct: 'I want to grow in a bilingual customer service role.',
        explanation: 'La respuesta debe conectar tu meta con el puesto.',
      },
    },
  ];

  for (const courseData of courses) {
    const course = await prisma.course.upsert({
      where: { slug: courseData.slug },
      update: {
        title: courseData.title,
        summary: courseData.summary,
        level: courseData.level,
        weeks: courseData.weeks,
        minMembership: courseData.minMembership,
        sortOrder: courseData.sortOrder,
        published: true,
      },
      create: {
        slug: courseData.slug,
        title: courseData.title,
        summary: courseData.summary,
        level: courseData.level,
        weeks: courseData.weeks,
        minMembership: courseData.minMembership,
        sortOrder: courseData.sortOrder,
      },
    });

    const existingModules = await prisma.module.count({ where: { courseId: course.id } });
    if (existingModules === 0) {
      for (const [index, mod] of courseData.modules.entries()) {
        const created = await prisma.module.create({
          data: { courseId: course.id, title: mod.title, goal: mod.goal, sortOrder: index + 1 },
        });
        for (const [contentIndex, content] of mod.contents.entries()) {
          await prisma.content.create({
            data: {
              moduleId: created.id,
              title: content[0],
              kind: content[1],
              url: content[2],
              body: content[3],
              sortOrder: contentIndex + 1,
            },
          });
        }
      }
    }

    const existingExam = await prisma.exam.findFirst({ where: { courseId: course.id, title: courseData.exam.title } });
    if (!existingExam) {
      await prisma.exam.create({
        data: {
          courseId: course.id,
          title: courseData.exam.title,
          instructions: 'Elige una respuesta. Tienes 3 intentos. El mínimo para aprobar es 70%.',
          questions: {
            create: {
              prompt: courseData.exam.prompt,
              options: courseData.exam.options,
              correct: courseData.exam.correct,
              explanation: courseData.exam.explanation,
              sortOrder: 1,
            },
          },
        },
      });
    }

    await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: student.id, courseId: course.id } },
      update: {},
      create: { userId: student.id, courseId: course.id },
    });
  }

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({
      data: [
        { title: 'Club de conversación', body: 'Esta semana hay club en línea el jueves a las 7:00 p. m.' },
        { title: 'Simulacro de entrevista', body: 'Los alumnos Silver y Gold pueden practicar en el laboratorio del campus.' },
      ],
    });
  }

  if ((await prisma.clubSession.count()) === 0) {
    await prisma.clubSession.create({
      data: {
        title: 'Club de fluidez',
        coach: 'Coach Andrea',
        startsAt: addDays(2),
        modality: 'ONLINE',
        seats: 20,
        joinUrl: 'https://zoom.us',
      },
    });
  }

  console.log('Seed listo', { admin: admin.email, student: student.email });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
