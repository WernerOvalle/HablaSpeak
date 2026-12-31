import Link from 'next/link';
import { PublicHeader } from '@/components/PublicHeader';

const plans = [
  { name: 'VIP', time: '3 meses', price: 'Q1,499', items: ['Cursos base', 'Tutor personal', 'Club de conversación'] },
  { name: 'Silver', time: '6 meses', price: 'Q2,699', items: ['Todo VIP', 'Laboratorio de entrevistas', 'Exámenes de avance'] },
  { name: 'Gold', time: '11 meses', price: 'Q4,299', items: ['Todo Silver', 'Certificado del campus', 'Ruta completa de call center'] },
];

export default function PricingPage() {
  return (
    <main>
      <PublicHeader />
      <section className="shell" style={{ paddingBottom: 48 }}>
        <h1 style={{ fontSize: 48 }}>Elige tu membresía</h1>
        <p className="muted">Precios de demostración en quetzales. La academia puede cambiarlos en su oferta comercial.</p>
        <div className="cards-3" style={{ marginTop: 24 }}>
          {plans.map((plan) => (
            <article key={plan.name} className="card" style={{ padding: 22 }}>
              <span className="chip">{plan.time}</span>
              <h2>{plan.name}</h2>
              <p className="display" style={{ fontSize: 36, margin: '8px 0' }}>{plan.price}</p>
              <ul>
                {plan.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
              <Link href="/asesoria" className="btn btn-primary">Quiero esta membresía</Link>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
