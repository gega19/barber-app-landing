import { ArrowUpRight, CalendarDays, QrCode, Images } from 'lucide-react';
import Button from '../ui/Button';

export default function CTA() {
  return (
    <section id="for-professionals" className="py-16 md:py-24 border-t border-white/10">
      <div className="container mx-auto px-5">
        <div className="rounded-[2rem] bg-[#252922] p-7 md:p-14 grid md:grid-cols-2 gap-10 md:gap-16 items-center">
          <div><p className="text-primary-gold text-xs font-semibold tracking-[.18em] uppercase mb-5">Para barberos y barberías</p><h2 className="text-3xl md:text-5xl leading-[1.1] tracking-tight font-semibold mb-5">Tu trabajo merece<br />ser descubierto.</h2><p className="text-text-secondary leading-relaxed mb-7">Dale un lugar a tus mejores cortes, organiza tu disponibilidad y comparte un enlace para recibir reservas.</p><Button href="/download" className="gap-2">Empezar con Bartop <ArrowUpRight size={18} /></Button></div>
          <div className="space-y-6">{[
            { icon: Images, title: 'Un perfil que muestra tu trabajo', text: 'Publica tu portafolio, servicios y especialidades.' },
            { icon: CalendarDays, title: 'Tu agenda, más organizada', text: 'Configura horarios y consulta las citas de tus clientes.' },
            { icon: QrCode, title: 'Un enlace listo para compartir', text: 'Lleva tu reserva a Instagram, WhatsApp o al mostrador con tu QR.' },
          ].map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-4"><div className="p-3 rounded-2xl bg-black/20 text-primary-gold h-fit"><Icon size={22} /></div><div><h3 className="font-semibold mb-1">{title}</h3><p className="text-sm text-text-secondary leading-relaxed">{text}</p></div></div>)}</div>
        </div>
      </div>
    </section>
  );
}
