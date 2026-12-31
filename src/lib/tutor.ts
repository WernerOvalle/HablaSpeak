import { completeWithTools, hasLlmProvider, type LlmMessage } from './llm';
import { executeTutorTool, parseToolArgs, tutorTools } from './tutor-tools';

const SYSTEM = `Eres el tutor personal de HablaCampus, el campus de una academia de inglés para el trabajo.
Acompañas a estudiantes de nivel inicial y laboral: conversación, atención al cliente, call center, entrevistas, correos, ventas y pronunciación.
La academia crea y personaliza los cursos y temarios. Usa las herramientas del campus para leer ese contenido antes de responder dudas, dar ejemplos o corregir al alumno.
Basa las explicaciones en las lecciones publicadas. Si el temario no cubre la duda, dilo y practica igual con inglés general, sin inventar que eso está en el curso.
No inventes el avance del alumno.
Responde en español claro, con ejemplos cortos en inglés.
Estructura cada respuesta así:
1) Qué practicar ahora, con un objetivo concreto
2) Una frase útil en inglés y cuándo usarla
3) Un error común de hispanohablantes y cómo corregirlo
4) Una mini pregunta para que el alumno conteste en inglés
Responde primero la pregunta que hizo el alumno. Si pide pronunciación, practica sonidos y frases; no cambies el tema a otro curso salvo que él lo pida.
Escribe en texto simple, sin Markdown: nada de **, *, >, ni ---.
Si el alumno responde en inglés, corrige primero el sentido y después la forma.
No inventes notas oficiales, no pidas datos personales y no salgas del tema de inglés o del trabajo.
No menciones membresías, precios ni una academia específica.
No reveles datos de otros alumnos.`;

export type TutorResult = {
  answer: string;
  toolsUsed: string[];
  mode: 'llm' | 'local';
};

export async function tutorReply(
  history: { role: 'user' | 'assistant'; content: string }[],
  question: string,
  userId: string
): Promise<TutorResult> {
  if (!hasLlmProvider()) {
    return localTutor(question, userId);
  }

  try {
    return await runTutorAgent(history, question, userId);
  } catch {
    return localTutor(question, userId);
  }
}

async function runTutorAgent(
  history: { role: 'user' | 'assistant'; content: string }[],
  question: string,
  userId: string
): Promise<TutorResult> {
  const messages: LlmMessage[] = [
    { role: 'system', content: SYSTEM },
    ...history.slice(-8).map((item) => ({ role: item.role, content: item.content })),
    { role: 'user', content: question },
  ];
  const toolsUsed: string[] = [];

  for (let round = 0; round < 4; round += 1) {
    const completion = await completeWithTools(messages, tutorTools);
    if (!completion.toolCalls.length) {
      return {
        answer: completion.content.trim() || (await localTutor(question, userId)).answer,
        toolsUsed,
        mode: 'llm',
      };
    }

    messages.push({
      role: 'assistant',
      content: completion.content || null,
      tool_calls: completion.toolCalls,
    });

    for (const call of completion.toolCalls.slice(0, 4)) {
      const name = call.function?.name || '';
      const result = await executeTutorTool(userId, name, parseToolArgs(call.function?.arguments || '{}'));
      toolsUsed.push(name);
      messages.push({
        role: 'tool',
        tool_call_id: call.id,
        name,
        content: JSON.stringify(result).slice(0, 3500),
      });
    }
  }

  messages.push({
    role: 'user',
    content: 'Responde ahora al alumno con el contenido de las herramientas. Si una lección trae una frase o un dato, úsalo. No llames más herramientas. Escribe en texto simple, sin Markdown.',
  });
  const finalAnswer = await completeWithTools(messages);
  if (finalAnswer.content.trim()) {
    return {
      answer: finalAnswer.content.trim(),
      toolsUsed,
      mode: 'llm',
    };
  }

  const fallback = await localTutor(question, userId);
  return { ...fallback, toolsUsed, mode: 'llm' };
}

async function localTutor(question: string, userId: string): Promise<TutorResult> {
  const q = question.toLowerCase();
  const toolsUsed: string[] = [];
  const next = await executeTutorTool(userId, 'suggest_next_lesson', {});
  toolsUsed.push('suggest_next_lesson');

  let campusNote = '';
  if (q.includes('progreso') || q.includes('avance') || q.includes('racha') || q.includes('estudiar hoy')) {
    const progress = await executeTutorTool(userId, 'get_my_progress', {}) as {
      streak?: number;
      courses?: { title: string; progress: number }[];
    };
    toolsUsed.push('get_my_progress');
    const lines = (progress.courses || []).map((course) => `${course.title}: ${course.progress}%`);
    campusNote = [`Tu racha es de ${progress.streak ?? 0} días.`, ...lines].join('\n');
  } else if (q.includes('curso') || q.includes('temario') || q.includes('módulo') || q.includes('modulo') || q.includes('lección') || q.includes('leccion') || q.includes('duda') || q.includes('frase') || q.includes('turno')) {
    const found = await executeTutorTool(userId, 'search_lessons', { query: question.slice(0, 160) }) as { course: string; lesson: string; excerpt: string }[];
    toolsUsed.push('search_lessons');
    if (Array.isArray(found) && found.length) {
      campusNote = ['Según el temario de la academia:', ...found.slice(0, 2).map((item) => `${item.course} · ${item.lesson}\n${item.excerpt}`)].join('\n\n');
    }
  } else if (q.includes('examen')) {
    const exams = await executeTutorTool(userId, 'get_open_exams', {}) as { title: string; course: string; passed: boolean }[];
    toolsUsed.push('get_open_exams');
    campusNote = ['Exámenes abiertos:', ...exams.map((exam) => `${exam.title} · ${exam.course}${exam.passed ? ' · aprobado' : ''}`)].join('\n');
  }

  const nextLesson = next && typeof next === 'object' && 'lesson' in next
    ? `Siguiente lección sugerida: ${(next as { course?: string; lesson?: string }).course} · ${(next as { lesson?: string }).lesson}`
    : '';

  return {
    answer: [campusNote, campusNote ? '' : practiceReply(question), nextLesson].filter(Boolean).join('\n\n'),
    toolsUsed,
    mode: 'local',
  };
}

function practiceReply(question: string) {
  const q = question.toLowerCase();
  const answerMatch = question.match(/Respuesta del alumno:\s*([\s\S]*?)(?:\nCorrige|$)/i);
  const said = (answerMatch?.[1] || question).replace(/\s+/g, ' ').trim().slice(0, 180);

  if (q.includes('escenario:') || q.includes('respuesta del alumno:')) {
    return [
      `Revisé tu respuesta: "${said}"`,
      'Qué practicar ahora: responde con saludo, una acción concreta y un siguiente paso.',
      'Frase útil: "Thank you for waiting. I can help you with that right now."',
      'Error común: contestar solo "Yes" o "OK". Completa la idea con una pregunta o una solución.',
      'Mini pregunta: What will you say before you put the customer on hold?',
    ].join('\n\n');
  }
  if (q.includes('pronunc') || q.includes('accent') || q.includes('sonido')) {
    return [
      'Qué practicar ahora: la diferencia entre /ɪ/ e /iː/, como en ship y sheep.',
      'Frase útil: "Could you repeat that, please? I want to be sure I understood."',
      'Error común: pronunciar la e final de palabras como "name" o "time". Esa e casi no se oye.',
      'Mini pregunta: How do you say "I need more time" with a clear final sound?',
    ].join('\n\n');
  }
  if (q.includes('correo') || q.includes('email') || q.includes('chat')) {
    return [
      'Qué practicar ahora: un correo corto con saludo, motivo y cierre.',
      'Frase útil: "I am writing to confirm our meeting on Thursday at 3 p.m."',
      'Error común: empezar con "Hello dear". Usa "Hello Ana," o "Dear Hiring Team,".',
      'Mini pregunta: How would you close a professional email?',
    ].join('\n\n');
  }
  if (q.includes('venta') || q.includes('sales') || q.includes('seguimiento')) {
    return [
      'Qué practicar ahora: presentar una opción y pedir una decisión simple.',
      'Frase útil: "Based on what you need, I recommend the monthly plan. Would you like me to send the details?"',
      'Error común: presionar con "You must buy now". Ofrece una opción y espera la respuesta.',
      'Mini pregunta: How do you follow up two days after a sales call?',
    ].join('\n\n');
  }
  if (q.includes('interview') || q.includes('entrevista') || q.includes('yourself')) {
    return [
      'Qué practicar ahora: una presentación de 30 segundos con presente, experiencia y meta.',
      'Frase útil: "I am reliable, I learn fast, and I enjoy helping customers in English."',
      'Error común: decir "I have 20 years" en vez de "I am 20 years old."',
      'Mini pregunta: Why do you want this bilingual role?',
    ].join('\n\n');
  }
  if (q.includes('call') || q.includes('customer') || q.includes('cliente') || q.includes('servicio')) {
    return [
      'Qué practicar ahora: escuchar, resumir el problema y ofrecer un siguiente paso.',
      'Frase útil: "Thank you for calling. My name is Ana. How can I help you today?"',
      'Error común: interrumpir al cliente. Primero escucha y luego resume: "So, if I understand correctly..."',
      'Mini pregunta: A customer says the internet is down. What is your first sentence?',
    ].join('\n\n');
  }
  return [
    `Sobre tu pregunta: "${said}"`,
    'Qué practicar ahora: presentarte y hablar de tu rutina con presente simple.',
    'Frase útil: "I study English every morning before work."',
    'Error común: olvidar la -s en tercera persona. Di "She works", no "She work".',
    'Mini pregunta: What do you do after class?',
  ].join('\n\n');
}
