import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';

const benefits = [
  { title: 'Método práctico', text: 'Clases cortas, conversación guiada y práctica diaria para perder el miedo a hablar.' },
  { title: 'Camino al empleo', text: 'Temarios de call center, entrevistas y acento, pensados para trabajos bilingües.' },
  { title: 'Tutor personal', text: 'Un tutor de IA corrige, propone frases útiles y te deja una pregunta para practicar.' },
];

export default function HomePage() {
  return (
    <main>
      <PublicHeader />
      <section className="shell hero-grid" style={{ padding: '28px 0 48px' }}>
        <div>
          <span className="chip">Guatemala · El Salvador · Nicaragua · En línea</span>
          <h1 style={{ fontSize: 'clamp(40px, 7vw, 72px)', lineHeight: 0.95, margin: '16px 0' }}>
            Inglés para el trabajo, con un campus en el bolsillo.
          </h1>
          <p className="muted" style={{ fontSize: 20, maxWidth: 560 }}>
            HablaCampus es la plataforma para academias que preparan estudiantes para call centers y empleos bilingües.
            Cursos, temarios, exámenes, contenidos y un tutor personal, en teléfono y computadora.
          </p>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 22 }}>
            <Link href="/asesoria" className="btn btn-accent">Pedir asesoría gratis</Link>
            <Link href="/login" className="btn btn-primary">Entrar al campus</Link>
          </div>
          <div style={{ display: 'flex', gap: 18, marginTop: 28, flexWrap: 'wrap' }}>
            <div><strong style={{ fontSize: 28 }}>11 meses</strong><div className="muted">ruta completa Gold</div></div>
            <div><strong style={{ fontSize: 28 }}>24/7</strong><div className="muted">práctica y tutor</div></div>
            <div><strong style={{ fontSize: 28 }}>5 sedes</strong><div className="muted">modelo presencial + online</div></div>
          </div>
        </div>
        <div className="card" style={{ padding: 22 }}>
          <p className="chip">Vista del alumno</p>
          <h2 style={{ marginTop: 12 }}>Hoy toca: apertura de llamada</h2>
          <p className="muted">Módulo 3 · Inglés para call center</p>
          <div style={{ display: 'grid', gap: 10, marginTop: 16 }}>
            {['Saludo profesional', 'Confirmar el problema', 'Cerrar con siguiente paso'].map((item, index) => (
              <div key={item} style={{ display: 'flex', justifyContent: 'space-between', padding: 12, borderRadius: 16, background: 'var(--bg)' }}>
                <span>{item}</span>
                <strong>{index === 0 ? 'Listo' : 'Pendiente'}</strong>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16 }}>Racha de práctica: <strong>6 días</strong></p>
        </div>
      </section>

      <section className="shell cards-3" style={{ paddingBottom: 48 }}>
        {benefits.map((item) => (
          <article key={item.title} className="card" style={{ padding: 20 }}>
            <h3>{item.title}</h3>
            <p className="muted">{item.text}</p>
          </article>
        ))}
      </section>

      <section className="shell card" style={{ padding: 24, marginBottom: 48 }}>
        <h2>Qué puede vender una academia con este campus</h2>
        <div className="cards-2" style={{ marginTop: 16 }}>
          <p>Panel admin para crear cursos, temarios, enlaces de contenido y exámenes sin tocar código.</p>
          <p>Membresías VIP, Silver y Gold con acceso distinto a laboratorios y certificados.</p>
          <p>Registro de asesorías para el equipo comercial de cada sede.</p>
          <p>Progreso, rachas y un tutor que acompaña al alumno fuera de clase.</p>
        </div>
        <Link href="/precios" className="btn btn-primary" style={{ marginTop: 12 }}>Ver membresías</Link>
      </section>
    </main>
  );
}
