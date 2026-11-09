import { Search, CalendarDays, CheckCircle2 } from 'lucide-react';
import Button from '../ui/Button';

const steps = [
  { icon: Search, title: 'Elige un profesional', description: 'Explora barberos o entra a una barbería y elige a quién quieres reservar.' },
  { icon: CalendarDays, title: 'Encuentra tu horario', description: 'Selecciona un servicio, una fecha y uno de los turnos disponibles.' },
  { icon: CheckCircle2, title: 'Envía tu reserva', description: 'Completa tus datos, consulta las opciones de pago y guarda la referencia de tu cita.' },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="py-20 bg-background-card">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">Tu próxima cita con <span className="text-primary-gold">Bartop</span></h2>
          <p className="text-lg text-text-secondary">Desde la app o desde la web como invitado.</p>
        </div>
        <ol className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {steps.map(({ icon: Icon, title, description }, index) => (
            <li key={title} className="rounded-2xl bg-background-dark p-7 border border-border-gold/20">
              <div className="flex items-center justify-between mb-6 text-primary-gold"><Icon size={28} /><span className="text-sm">0{index + 1}</span></div>
              <h3 className="text-xl font-semibold mb-3">{title}</h3>
              <p className="text-text-secondary leading-relaxed">{description}</p>
            </li>
          ))}
        </ol>
        <div className="text-center mt-10"><Button href="#professionals">Buscar profesional</Button></div>
      </div>
    </section>
  );
}
