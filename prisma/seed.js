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

const courses = [
  {
    slug: 'ingles-desde-cero',
    title: 'Inglés desde cero',
    summary: 'Base para hablar en clase y en la vida diaria: saludos, rutina, preguntas y presente simple.',
    level: 'Inicial',
    weeks: 12,
    sortOrder: 1,
    modules: [
      {
        title: 'Saludos y presentación',
        goal: 'Saludar, decir tu nombre y preguntar el nombre de otra persona.',
        contents: [
          ['Frases para presentarte', 'ARTICLE', null, 'Hello. My name is María. I am a student. Nice to meet you. What is your name? Practica en voz alta y cambia el nombre.'],
          ['Video de presentaciones', 'VIDEO', 'https://www.youtube.com/watch?v=0HhKqgCcLDE', 'Mira el video, pausa y repite cada presentación. Luego grábate diciendo la tuya.'],
        ],
      },
      {
        title: 'Preguntas simples',
        goal: 'Pedir y dar información básica con what, where y when.',
        contents: [
          ['Preguntas de todos los días', 'ARTICLE', null, 'What do you study? Where do you live? When do you start work? Responde con oraciones completas, no solo con yes o no.'],
          ['Práctica: información personal', 'ARTICLE', null, 'I live in Guatemala City. I study English in the evening. I start class at 6 p.m. Escribe tres preguntas y tres respuestas sobre tu día.'],
        ],
      },
      {
        title: 'Rutina y presente simple',
        goal: 'Contar tu día de estudio y tus actividades.',
        contents: [
          ['Presente simple en la vida diaria', 'ARTICLE', null, 'I study every morning. She works in the afternoon. Do you practice at night? Recuerda la -s en he, she e it.'],
          ['Mi rutina de estudio', 'ARTICLE', null, 'After class I review new words. Then I practice with the tutor. On weekends I speak with a partner. Cuenta tu rutina en cinco oraciones.'],
        ],
      },
      {
        title: 'Números, horas y datos de contacto',
        goal: 'Decir teléfonos, horas y correos con claridad.',
        contents: [
          ['Horas y citas', 'ARTICLE', null, 'The class starts at seven thirty. Can we meet at 3 p.m.? I am free on Friday morning. Practica cinco horas distintas.'],
          ['Datos de contacto', 'ARTICLE', null, 'My phone number is 5555-1212. My email is maria@example.com. Could you spell your last name? Deletrea tu apellido letra por letra.'],
        ],
      },
    ],
    exam: {
      title: 'Examen inicial',
      questions: [
        {
          prompt: 'Choose the correct sentence.',
          options: ['She work every day.', 'She works every day.', 'She working every day.'],
          correct: 'She works every day.',
          explanation: 'En presente simple, la tercera persona lleva -s.',
        },
        {
          prompt: 'How do you ask someone\'s name?',
          options: ['What is your name?', 'Where is your name?', 'Who name you?'],
          correct: 'What is your name?',
          explanation: 'La pregunta natural es What is your name?',
        },
        {
          prompt: 'Choose the best answer to "When do you study?"',
          options: ['I study at night.', 'I am study night.', 'Study I night.'],
          correct: 'I study at night.',
          explanation: 'La respuesta completa usa sujeto, verbo y tiempo.',
        },
      ],
    },
  },
  {
    slug: 'ingles-call-center',
    title: 'Conversación diaria',
    summary: 'Saludar, pedir ayuda, aclarar una idea y cerrar una conversación con naturalidad.',
    level: 'Básico',
    weeks: 10,
    sortOrder: 2,
    modules: [
      {
        title: 'Apertura de llamada',
        goal: 'Saludar, presentarte y ofrecer ayuda.',
        contents: [
          ['Frases de apertura', 'ARTICLE', null, 'Thank you for calling. My name is María. How can I help you today? Di la apertura completa, sin saltarte el nombre.'],
          ['Tono y ritmo', 'ARTICLE', null, 'Speak slowly. Smile while you talk. Pause after the greeting. El cliente debe entender tu nombre en la primera frase.'],
        ],
      },
      {
        title: 'Verificar datos',
        goal: 'Confirmar nombre, cuenta y motivo sin sonar brusco.',
        contents: [
          ['Preguntas de verificación', 'ARTICLE', null, 'May I have your full name, please? Can you confirm the last four digits? What is the best number to reach you?'],
          ['Confirmar lo que entendiste', 'ARTICLE', null, 'Just to confirm, the account is under María López. Is that correct? Si hay un error, pide que lo repitan con calma.'],
        ],
      },
      {
        title: 'Clientes molestos',
        goal: 'Escuchar, resumir y ofrecer un siguiente paso.',
        contents: [
          ['Empatía y resumen', 'ARTICLE', null, 'I am sorry about that. So, if I understand correctly, the internet has been down since this morning. Let me check that for you.'],
          ['Cuando no sabes la respuesta', 'ARTICLE', null, 'I do not have that information yet. May I place you on a brief hold? I will be right back. Nunca dejes al cliente en silencio.'],
        ],
      },
      {
        title: 'Cierre de llamada',
        goal: 'Resumir la solución y despedirte con claridad.',
        contents: [
          ['Cerrar con siguiente paso', 'ARTICLE', null, 'I have reset your password. You should receive an email in five minutes. Is there anything else I can help you with?'],
          ['Guía de práctica en vivo', 'LINK', 'https://zoom.us', 'Usa esta sala cuando tu coach comparta el enlace real de la práctica de llamadas.'],
        ],
      },
    ],
    exam: {
      title: 'Examen de conversación',
      questions: [
        {
          prompt: 'What is the best opening line?',
          options: ['What do you want?', 'Thank you for calling. How can I help you today?', 'Call later.'],
          correct: 'Thank you for calling. How can I help you today?',
          explanation: 'La apertura profesional agradece la llamada y ofrece ayuda.',
        },
        {
          prompt: 'A customer is upset. What should you do first?',
          options: ['Interrupt and give the policy.', 'Listen and summarize the problem.', 'Transfer the call immediately.'],
          correct: 'Listen and summarize the problem.',
          explanation: 'Primero escucha y confirma que entendiste el problema.',
        },
        {
          prompt: 'Choose the best closing line.',
          options: ['Bye.', 'Is there anything else I can help you with?', 'You are done.'],
          correct: 'Is there anything else I can help you with?',
          explanation: 'El cierre confirma si el cliente necesita algo más.',
        },
      ],
    },
  },
  {
    slug: 'entrevistas-bilingues',
    title: 'Hablar de ti',
    summary: 'Presentación personal, gustos, experiencia y preguntas para seguir conversando.',
    level: 'Básico',
    weeks: 6,
    sortOrder: 3,
    modules: [
      {
        title: 'Tell me about yourself',
        goal: 'Armar una presentación de 30 a 45 segundos.',
        contents: [
          ['Estructura de respuesta', 'ARTICLE', null, 'Presente: I am a customer service student. Experiencia: I practiced calls in class. Meta: I want to grow in a bilingual role.'],
          ['Errores frecuentes', 'ARTICLE', null, 'Di "I am 20 years old", no "I have 20 years". Di "I have experience helping customers", no una lista memorizada sin pausas.'],
        ],
      },
      {
        title: 'Fortalezas con ejemplo',
        goal: 'Responder con una cualidad y un ejemplo corto.',
        contents: [
          ['Fortaleza más ejemplo', 'ARTICLE', null, 'I stay calm under pressure. For example, in a practice call I listened, summarized the problem, and offered a next step.'],
          ['Debilidad profesional', 'ARTICLE', null, 'I used to speak too fast. Now I pause and check if the other person understood. Muestra una mejora real.'],
        ],
      },
      {
        title: 'Preguntas para el reclutador',
        goal: 'Cerrar la entrevista con una pregunta útil.',
        contents: [
          ['Preguntas de cierre', 'ARTICLE', null, 'What does a successful first month look like? What training do new agents receive? Thank you for your time. I am interested in the next step.'],
        ],
      },
    ],
    exam: {
      title: 'Examen de presentación',
      questions: [
        {
          prompt: 'Which answer is more professional?',
          options: ['I need money.', 'I want to grow in a bilingual customer service role.', 'I do not know.'],
          correct: 'I want to grow in a bilingual customer service role.',
          explanation: 'La respuesta debe conectar tu meta con el puesto.',
        },
        {
          prompt: 'Choose the correct sentence.',
          options: ['I have 22 years.', 'I am 22 years old.', 'I am 22 years.'],
          correct: 'I am 22 years old.',
          explanation: 'La edad se dice con to be y years old.',
        },
        {
          prompt: 'What is a good closing question?',
          options: ['How much vacation do I get on day one?', 'What does success look like in the first month?', 'Can I leave early every Friday?'],
          correct: 'What does success look like in the first month?',
          explanation: 'Una buena pregunta de cierre muestra interés y mantiene la conversación.',
        },
      ],
    },
  },
  {
    slug: 'atencion-al-cliente',
    title: 'Pedir y dar información',
    summary: 'Escuchar una solicitud, aclarar el problema y responder con claridad en inglés.',
    level: 'Intermedio',
    weeks: 8,
    sortOrder: 4,
    modules: [
      {
        title: 'Recibir al cliente',
        goal: 'Saludar en persona o por chat y ofrecer ayuda.',
        contents: [
          ['Saludo de servicio', 'ARTICLE', null, 'Good morning. Welcome. How can I help you today? En chat: Hi, thanks for reaching out. How can I help?'],
          ['Pedir que repitan', 'ARTICLE', null, 'Could you repeat that, please? Did you say the order number is 4821? Pedir claridad es profesional.'],
        ],
      },
      {
        title: 'Aclarar el problema',
        goal: 'Hacer preguntas concretas y resumir.',
        contents: [
          ['Preguntas útiles', 'ARTICLE', null, 'When did the problem start? Have you tried restarting the device? What would a good solution look like for you?'],
          ['Resumen del caso', 'ARTICLE', null, 'So, the package arrived late and one item is missing. I will open a case and send you the number.'],
        ],
      },
      {
        title: 'Dar una solución',
        goal: 'Explicar el siguiente paso en lenguaje simple.',
        contents: [
          ['Explicar el siguiente paso', 'ARTICLE', null, 'I can replace the item or issue a refund. Which option do you prefer? You will receive a confirmation today.'],
          ['Cuando la solución tarda', 'ARTICLE', null, 'This will take two business days. I will follow up tomorrow morning. Thank you for your patience.'],
        ],
      },
    ],
    exam: {
      title: 'Examen de pedir información',
      questions: [
        {
          prompt: 'The customer speaks too fast. What do you say?',
          options: ['Talk slower.', 'Could you repeat that, please?', 'I do not care.'],
          correct: 'Could you repeat that, please?',
          explanation: 'Pedir que repitan es claro y cortés.',
        },
        {
          prompt: 'Choose the best summary.',
          options: ['Problem.', 'So, the package arrived late and one item is missing.', 'You said something.'],
          correct: 'So, the package arrived late and one item is missing.',
          explanation: 'El resumen confirma los hechos importantes.',
        },
      ],
    },
  },
  {
    slug: 'correos-y-chat',
    title: 'Escritura y mensajes',
    summary: 'Mensajes cortos para confirmar planes, pedir información y dar seguimiento.',
    level: 'Intermedio',
    weeks: 6,
    sortOrder: 5,
    modules: [
      {
        title: 'Estructura de un correo',
        goal: 'Escribir saludo, motivo, detalle y cierre.',
        contents: [
          ['Plantilla corta', 'ARTICLE', null, 'Hello Ana, I am writing to confirm our meeting on Thursday at 3 p.m. Please let me know if that time still works. Best regards, María.'],
          ['Asuntos claros', 'ARTICLE', null, 'Usa asuntos como Meeting confirmation o Follow-up on order 4821. Evita asuntos vacíos como Hi o Question.'],
        ],
      },
      {
        title: 'Chat profesional',
        goal: 'Responder rápido sin perder cortesía.',
        contents: [
          ['Mensajes de chat', 'ARTICLE', null, 'Hi Luis, I received your request. I am checking the order now. I will update you in 10 minutes.'],
          ['Pedir una acción', 'ARTICLE', null, 'Could you send the invoice, please? Thank you. Un mensaje, una acción.'],
        ],
      },
      {
        title: 'Seguimiento',
        goal: 'Escribir de nuevo sin sonar insistente.',
        contents: [
          ['Seguimiento amable', 'ARTICLE', null, 'Hello Ana, I am following up on my email from Monday. Please let me know if you need anything else from me. Best regards, María.'],
        ],
      },
    ],
    exam: {
      title: 'Examen de escritura',
      questions: [
        {
          prompt: 'Which subject line is clearer?',
          options: ['Hi', 'Meeting confirmation for Thursday', 'Question'],
          correct: 'Meeting confirmation for Thursday',
          explanation: 'El asunto debe decir el motivo del correo.',
        },
        {
          prompt: 'Choose the best opening.',
          options: ['Hello dear,', 'Hello Ana,', 'Hey you,'],
          correct: 'Hello Ana,',
          explanation: 'El saludo profesional usa el nombre y una coma.',
        },
      ],
    },
  },
  {
    slug: 'pronunciacion-laboral',
    title: 'Pronunciación',
    summary: 'Sonidos clave, ritmo y frases para que te entiendan al hablar inglés.',
    level: 'Básico',
    weeks: 6,
    sortOrder: 6,
    modules: [
      {
        title: 'Claridad al presentarte',
        goal: 'Decir tu nombre, puesto y empresa con pausas.',
        contents: [
          ['Pausas al hablar', 'ARTICLE', null, 'Hello. / My name is María López. / I am calling about your order. Haz una pausa corta después de cada idea.'],
          ['Deletrear con claridad', 'ARTICLE', null, 'L as in Lima. O as in Oscar. P as in Papa. Practica deletrear tu apellido despacio.'],
        ],
      },
      {
        title: 'Sonidos que cambian el sentido',
        goal: 'Distinguir pares comunes como ship/sheep y live/leave.',
        contents: [
          ['Pares mínimos', 'ARTICLE', null, 'ship / sheep, live / leave, full / fool. Escucha, repite y usa cada palabra en una frase corta.'],
          ['La -ed al final', 'ARTICLE', null, 'worked suena como /t/, played como /d/, wanted como /ɪd/. Di: I worked late. I played the audio. I wanted help.'],
        ],
      },
      {
        title: 'Frases de reparación',
        goal: 'Recuperar la conversación cuando no te entienden.',
        contents: [
          ['Cuando no te entienden', 'ARTICLE', null, 'Let me say that again. I mean the morning shift. Does that sound clear? Repite con otras palabras, no solo más fuerte.'],
        ],
      },
    ],
    exam: {
      title: 'Examen de pronunciación',
      questions: [
        {
          prompt: 'Someone did not understand you. What is the best response?',
          options: ['Speak much louder only.', 'Let me say that again.', 'Never mind.'],
          correct: 'Let me say that again.',
          explanation: 'Repetir con calma ayuda más que solo subir la voz.',
        },
        {
          prompt: 'How should you spell a name on a call?',
          options: ['Say the letters quickly.', 'Use examples, like L as in Lima.', 'Skip the spelling.'],
          correct: 'Use examples, like L as in Lima.',
          explanation: 'Los ejemplos hacen el deletreo más claro.',
        },
      ],
    },
  },
  {
    slug: 'ventas-y-seguimiento',
    title: 'Inglés para situaciones reales',
    summary: 'Preguntar, comparar opciones y responder con claridad en la vida diaria.',
    level: 'Intermedio',
    weeks: 6,
    sortOrder: 7,
    modules: [
      {
        title: 'Descubrir la necesidad',
        goal: 'Preguntar antes de ofrecer un producto.',
        contents: [
          ['Preguntas de necesidad', 'ARTICLE', null, 'What are you looking for today? What is most important for you: price, speed, or support? Escucha antes de recomendar.'],
        ],
      },
      {
        title: 'Presentar una opción',
        goal: 'Recomendar con una razón clara.',
        contents: [
          ['Recomendación simple', 'ARTICLE', null, 'Based on what you need, I recommend the monthly plan. It includes support and you can cancel anytime. Would you like the details?'],
        ],
      },
      {
        title: 'Objeciones y seguimiento',
        goal: 'Responder una duda y proponer el próximo contacto.',
        contents: [
          ['Objeción de precio', 'ARTICLE', null, 'I understand. The basic plan is a lower monthly cost. Would you like me to compare both options?'],
          ['Seguimiento', 'ARTICLE', null, 'I will call you tomorrow at 10 a.m. to answer any questions. Does that time work for you?'],
        ],
      },
    ],
    exam: {
      title: 'Examen de situaciones reales',
      questions: [
        {
          prompt: 'What should you do before recommending a plan?',
          options: ['Talk only about price.', 'Ask what the customer needs.', 'End the call.'],
          correct: 'Ask what the customer needs.',
          explanation: 'Primero entiendes la necesidad y después recomiendas.',
        },
        {
          prompt: 'Choose the best follow-up.',
          options: ['Buy now or I will hang up.', 'I will call you tomorrow at 10 a.m. Does that time work?', 'You decide later maybe.'],
          correct: 'I will call you tomorrow at 10 a.m. Does that time work?',
          explanation: 'El seguimiento propone un momento concreto y pide confirmación.',
        },
      ],
    },
  },
];

async function syncCourse(courseData, studentId) {
  const existing = await prisma.course.findUnique({
    where: { slug: courseData.slug },
    include: { modules: { select: { id: true } }, exams: { select: { id: true } } },
  });

  if (existing && existing.title !== courseData.title) {
    const legacyTitles = [
      'Inglés para call center',
      'Entrevistas bilingües',
      'Atención al cliente',
      'Correos y chat de trabajo',
      'Pronunciación para el trabajo',
      'Ventas y seguimiento',
    ];
    if (legacyTitles.includes(existing.title)) {
      await prisma.course.update({
        where: { id: existing.id },
        data: { title: courseData.title, summary: courseData.summary, level: courseData.level },
      });
    }
  }

  const course = existing || await prisma.course.create({
    data: {
      slug: courseData.slug,
      title: courseData.title,
      summary: courseData.summary,
      level: courseData.level,
      weeks: courseData.weeks,
      minMembership: 'TRIAL',
      sortOrder: courseData.sortOrder,
    },
  });

  if (!existing || existing.modules.length === 0) {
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

  if (existing && existing.exams.length > 0) {
    const legacyExamTitles = {
      'Examen de apertura': courseData.exam.title,
      'Examen de entrevista': courseData.exam.title,
      'Examen de atención al cliente': courseData.exam.title,
      'Examen de correos': courseData.exam.title,
      'Examen de ventas': courseData.exam.title,
    };
    const exams = await prisma.exam.findMany({ where: { courseId: course.id }, select: { id: true, title: true } });
    for (const exam of exams) {
      const nextTitle = legacyExamTitles[exam.title];
      if (nextTitle && nextTitle !== exam.title) {
        await prisma.exam.update({ where: { id: exam.id }, data: { title: nextTitle } });
      }
    }
  }

  if (!existing || existing.exams.length === 0) {
    const exam = await prisma.exam.create({
      data: {
        courseId: course.id,
        title: courseData.exam.title,
        instructions: 'Elige una respuesta. Tienes 3 intentos. El mínimo para aprobar es 70%.',
      },
    });
    for (const [index, question] of courseData.exam.questions.entries()) {
      await prisma.question.create({
        data: {
          examId: exam.id,
          kind: 'MULTIPLE_CHOICE',
          prompt: question.prompt,
          options: question.options,
          correct: question.correct,
          explanation: question.explanation,
          sortOrder: index + 1,
        },
      });
    }
  }

  if (courseData.slug === 'ingles-desde-cero') {
    const exam = await prisma.exam.findFirst({
      where: { courseId: course.id },
      include: { questions: true },
      orderBy: { createdAt: 'asc' },
    });
    if (exam && exam.instructions === 'Elige una respuesta. Tienes 3 intentos. El mínimo para aprobar es 70%.') {
      await prisma.exam.update({
        where: { id: exam.id },
        data: { instructions: 'Elige o completa la palabra correcta. Tienes 3 intentos. El mínimo para aprobar es 70%.' },
      });
    }
    if (exam && !exam.questions.some((question) => question.kind === 'FILL_BLANK')) {
      await prisma.question.create({
        data: {
          examId: exam.id,
          kind: 'FILL_BLANK',
          prompt: 'I ___ a student.',
          options: ['am', 'is', 'are'],
          correct: 'am',
          explanation: 'Con I se usa am: I am a student.',
          sortOrder: exam.questions.length + 1,
        },
      });
    }
  }

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: studentId, courseId: course.id } },
    update: {},
    create: { userId: studentId, courseId: course.id },
  });
}

async function seedDemoActivity(studentId) {
  if ((await prisma.contentProgress.count({ where: { userId: studentId } })) > 0) return;

  const published = await prisma.course.findMany({
    where: { published: true },
    orderBy: { sortOrder: 'asc' },
    include: {
      modules: { include: { contents: { orderBy: { sortOrder: 'asc' } } }, orderBy: { sortOrder: 'asc' } },
      exams: { orderBy: { createdAt: 'asc' }, take: 1 },
    },
  });

  const completionPlan = [0.7, 0.45, 0.3, 0.2, 0.55, 0.15, 0.4];
  for (const [courseIndex, course] of published.entries()) {
    const contents = course.modules.flatMap((mod) => mod.contents);
    const take = Math.max(1, Math.round(contents.length * (completionPlan[courseIndex] || 0.25)));
    for (const [index, content] of contents.slice(0, take).entries()) {
      const completedAt = new Date();
      completedAt.setDate(completedAt.getDate() - ((index + courseIndex) % 12));
      await prisma.contentProgress.upsert({
        where: { userId_contentId: { userId: studentId, contentId: content.id } },
        update: {},
        create: { userId: studentId, contentId: content.id, completedAt },
      });
    }

    const exam = course.exams[0];
    if (exam && courseIndex < 3) {
      const createdAt = new Date();
      createdAt.setDate(createdAt.getDate() - (courseIndex + 1));
      await prisma.examAttempt.create({
        data: {
          examId: exam.id,
          userId: studentId,
          score: [82, 64, 91][courseIndex],
          passed: [82, 64, 91][courseIndex] >= 70,
          answers: {},
          createdAt,
        },
      });
    }
  }

  const tutorDays = [1, 2, 4, 6];
  for (const daysAgo of tutorDays) {
    const createdAt = new Date();
    createdAt.setDate(createdAt.getDate() - daysAgo);
    await prisma.tutorMessage.create({
      data: { userId: studentId, role: 'user', content: '¿Cómo abro una llamada con cortesía?', createdAt },
    });
  }

  const practiceAt = new Date();
  practiceAt.setDate(practiceAt.getDate() - 3);
  await prisma.practiceSession.create({
    data: {
      userId: studentId,
      scenario: 'opening',
      transcript: { answer: 'Thank you for calling. How can I help you today?' },
      feedback: 'Buen inicio. Mantén el tono cordial.',
      createdAt: practiceAt,
    },
  });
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
      tagline: 'Aprende inglés en Centroamérica',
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
      update: {},
      create: { id, name, city, address, phone },
    });
  }

  const levelCount = await prisma.level.count();
  if (levelCount === 0) {
    const defaults = ['Inicial', 'Básico', 'Intermedio', 'Avanzado'];
    for (const [index, name] of defaults.entries()) {
      await prisma.level.create({ data: { name, sortOrder: index + 1 } });
    }
  }

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: 'Dirección HablaCampus',
      hashedPassword: hashPassword(adminPassword),
      role: 'ADMIN',
      active: true,
    },
  });

  const student = await prisma.user.upsert({
    where: { email: studentEmail },
    update: {},
    create: {
      email: studentEmail,
      name: 'María López',
      hashedPassword: hashPassword(studentPassword),
      active: true,
      level: 'Básico',
      modality: 'PRESENCIAL',
      branchId: 'campus-central',
      streakCurrent: 6,
    },
  });

  for (const courseData of courses) {
    await syncCourse(courseData, student.id);
  }

  await seedDemoActivity(student.id);

  await prisma.announcement.updateMany({
    where: { title: 'Simulacro de entrevista' },
    data: {
      title: 'Práctica de conversación',
      body: 'Puedes practicar inglés todos los días en el laboratorio del campus.',
    },
  });

  if ((await prisma.announcement.count()) === 0) {
    await prisma.announcement.createMany({
      data: [
        { title: 'Club de conversación', body: 'Esta semana hay club en línea el jueves a las 7:00 p. m.' },
        { title: 'Práctica de conversación', body: 'Puedes practicar inglés todos los días en el laboratorio del campus.' },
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

  console.log('Seed listo', { admin: admin.email, student: student.email, courses: courses.length });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
