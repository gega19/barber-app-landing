'use client';

import Image from 'next/image';
import { ArrowUpRight, Scissors, Star } from 'lucide-react';
import { TopBarber, mediaUrl } from '@/lib/api';

export default function BarberCard({ barber, onClick }: { barber: TopBarber; onClick?: () => void }) {
  const avatar = barber.avatar || barber.image;
  return (
    <button onClick={onClick} className="group w-full h-full text-left bg-background-card border border-white/10 rounded-3xl overflow-hidden hover:border-primary-gold/50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-gold">
      {barber.coverImage ? <div className="relative h-44"><Image src={mediaUrl(barber.coverImage)} alt={`Trabajo de ${barber.name}`} fill sizes="320px" className="object-cover transition-transform duration-500 group-hover:scale-105" /></div> : <div className="h-16 bg-[#252922] flex items-center px-5 gap-2 text-primary-gold/70"><Scissors size={17} /><span className="text-xs tracking-widest uppercase">Encuentra tu estilo</span></div>}
      <div className="p-5">
        <div className="flex gap-3 items-center mb-4">
          <div className="relative w-12 h-12 rounded-full overflow-hidden bg-[#30342f] shrink-0 flex items-center justify-center text-primary-gold font-semibold">{avatar ? <Image src={mediaUrl(avatar)} alt="" fill sizes="48px" className="object-cover" /> : barber.name.slice(0, 1).toUpperCase()}</div>
          <div className="min-w-0"><h3 className="text-lg font-semibold leading-tight break-words">{barber.name}</h3><p className="text-sm text-text-secondary mt-1 line-clamp-2">{barber.specialty || barber.specialties?.join(', ') || 'Barbero profesional'}</p></div>
        </div>
        <div className="text-xs text-text-secondary flex gap-1.5 items-center mb-5">{(barber.reviews || 0) > 0 ? <><Star size={14} className="text-primary-gold" /><span>{barber.rating.toFixed(1)} · {barber.reviews} reseñas</span></> : <span>Nuevo · Sin reseñas todavía</span>}</div>
        <div className="border-t border-white/10 pt-4 flex flex-wrap items-center justify-between gap-3"><span className="text-sm font-medium">{barber.startingPrice != null ? `Desde ${barber.priceCurrencySymbol || '$'}${barber.startingPrice.toFixed(2)}` : 'Consulta sus servicios'}</span><span className="inline-flex items-center gap-1 text-primary-gold text-xs font-semibold">Ver horarios <ArrowUpRight size={16} /></span></div>
      </div>
    </button>
  );
}
