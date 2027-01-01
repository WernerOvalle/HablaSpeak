import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';
import { LandingHero } from '@/components/LandingHero';
import { LandingBackdrop } from '@/components/LandingBackdrop';

const benefits = [
  { title: 'Cursos claros', text: 'El alumno entra a sus clases, materiales y enlaces desde el teléfono o la computadora.' },
  { title: 'Práctica todos los días', text: 'Fuera de clase puede hablar, escribir y repasar con un tutor personal, 24/7.' },
  { title: 'Avance visible', text: 'Exámenes, progreso y certificados quedan en el campus para el alumno y su academia.' },
];

const steps = [
  { title: 'Entra con tu usuario', text: 'La academia crea la cuenta. El alumno inicia sesión y ve sus cursos.' },
  { title: 'Estudia y practica', text: 'Lee el temario, completa lecciones y practica con el tutor cuando lo necesite.' },
  { title: 'Mide tu avance', text: 'Presenta exámenes, revisa tu progreso y sigue con la siguiente lección.' },
];

const courses = [
  'Inglés desde cero',
  'Conversación',
  'Gramática',
  'Pronunciación',
  'Comprensión oral',
  'Lectura',
  'Escritura',
];

const faqs = [
  { q: '¿Necesito instalar una aplicación?', a: 'No. HablaCampus funciona en el navegador del teléfono o de la computadora.' },
  { q: '¿Puedo practicar fuera de clase?', a: 'Sí. El tutor y el laboratorio de práctica están disponibles 24/7.' },
  { q: '¿Cómo obtengo mi usuario?', a: 'La academia crea la cuenta y te entrega el usuario y la contraseña.' },
];

export default function HomePage() {
  return (
    <main className="landing">
      <LandingBackdrop />
      <PublicHeader />
      <LandingHero />

      <section className="shell course-marquee reveal delay-3" aria-label="Temas de inglés">
        <div className="course-track">
          {[...courses, ...courses].map((course, index) => (
            <span key={`${course}-${index}`}>{course}</span>
          ))}
        </div>
      </section>

      <section className="shell landing-section">
        <p className="chip">Cómo funciona</p>
        <h2>Tres pasos para empezar a aprender</h2>
        <div className="cards-3">
          {steps.map((item, index) => (
            <article key={item.title} className="card benefit-card">
              <span className="step-index">{index + 1}</span>
              <h3>{item.title}</h3>
              <p className="muted">{item.text}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="shell cards-3 landing-benefits">
        {benefits.map((item, index) => (
          <article key={item.title} className={`card benefit-card reveal delay-${index + 1}`}>
            <h3>{item.title}</h3>
            <p className="muted">{item.text}</p>
          </article>
        ))}
      </section>

      <section className="shell landing-section">
        <p className="chip">Preguntas frecuentes</p>
        <h2>Lo que más preguntan antes de entrar</h2>
        <div className="faq-list">
          {faqs.map((item) => (
            <article key={item.q} className="card benefit-card">
              <h3>{item.q}</h3>
              <p className="muted">{item.a}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="shell landing-cta card">
        <div>
          <h2>Empieza a aprender inglés hoy</h2>
          <p className="muted">Entra al campus o pide información a tu academia.</p>
        </div>
        <div className="hero-actions">
          <Link href="/login" className="btn btn-primary">Entrar al campus</Link>
          <Link href="/asesoria" className="btn btn-accent">Pedir información</Link>
        </div>
      </section>
    </main>
  );
}
