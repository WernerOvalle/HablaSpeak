import { createAiChatCompletion } from './ai-chat';

const SYSTEM = `Eres el tutor personal de HablaCampus, una academia de inglés para el trabajo en Guatemala y Centroamérica.
Hablas con estudiantes que quieren un empleo bilingüe o de call center.
Responde en español claro, con ejemplos cortos en inglés.
Estructura cada respuesta así:
1) Qué practicar ahora
2) Una frase útil en inglés
3) Un error común y cómo corregirlo
4) Una mini pregunta para que el alumno conteste
No inventes notas oficiales, no pidas datos personales y no salgas del tema de inglés o entrevistas.`;

export async function tutorReply(history: { role: 'user' | 'assistant'; content: string }[], question: string) {
  const hasProvider = Boolean(process.env.GROQ_API_KEY || process.env.OPENROUTER_API_KEY);
  if (!hasProvider) {
    return localTutor(question);
  }

  try {
    return await createAiChatCompletion([
      { role: 'system', content: SYSTEM },
      ...history.slice(-8),
      { role: 'user', content: question },
    ]);
  } catch {
    return localTutor(question);
  }
}

function localTutor(question: string) {
  const q = question.toLowerCase();
  const answerMatch = question.match(/Respuesta del alumno:\s*([\s\S]*?)(?:\nCorrige|$)/i);
  const said = (answerMatch?.[1] || question).replace(/\s+/g, ' ').trim().slice(0, 180);
  if (q.includes('escenario:') || q.includes('respuesta del alumno:')) {
    return [
      `Revisé tu respuesta: "${said}"`,
      'Qué mejorar ahora: abre con un saludo, confirma el problema y cierra con un siguiente paso.',
      'Frase útil: "Thank you for calling. My name is María. How can I help you today?"',
      'Error común: responder demasiado corto. Agrega una pregunta para confirmar: "Could you tell me more about the problem?"',
      'Mini pregunta: How would you close the call after offering help?',
    ].join('\n\n');
  }
  if (q.includes('interview') || q.includes('entrevista') || q.includes('yourself')) {
    return [
      'Qué practicar ahora: una presentación de 30 segundos para una entrevista bilingüe.',
      'Frase útil: "I am a reliable person, I learn fast, and I enjoy helping customers in English."',
      'Error común: decir "I have 20 years" en vez de "I am 20 years old."',
      'Mini pregunta: How would you greet a hiring manager at the start of the interview?',
      'Modo de práctica local: conecta una clave de IA para respuestas más abiertas.',
    ].join('\n\n');
  }
  if (q.includes('call') || q.includes('customer') || q.includes('cliente')) {
    return [
      'Qué practicar ahora: abrir una llamada con calma y confirmar el problema.',
      'Frase útil: "Thank you for calling. My name is Ana. How can I help you today?"',
      'Error común: interrumpir al cliente. Primero escucha y luego resume: "So, if I understand correctly..."',
      'Mini pregunta: A customer says the internet is down. What is your first sentence?',
      'Modo de práctica local: conecta una clave de IA para respuestas más abiertas.',
    ].join('\n\n');
  }
  return [
    `Sobre tu pregunta: "${said}"`,
    'Qué practicar ahora: present simple para hablar de tu rutina de estudio y de trabajo.',
    'Frase útil: "I study English every morning before work."',
    'Error común: olvidar la -s en tercera persona. Di "She works", no "She work".',
    'Mini pregunta: What do you do after class?',
    'Modo de práctica local: conecta una clave de IA para respuestas más abiertas.',
  ].join('\n\n');
}
