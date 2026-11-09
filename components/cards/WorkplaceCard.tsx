'use client';

import Image from 'next/image';
import { ArrowUpRight, MapPin, Store } from 'lucide-react';
import { TopWorkplace, mediaUrl } from '@/lib/api';

export default function WorkplaceCard({ workplace, onClick }: { workplace: TopWorkplace; onClick?: () => void }) {
  const photo = workplace.banner || workplace.image;
  return (
    <button onClick={onClick} className="group w-full h-full text-left bg-background-card border border-white/10 rounded-3xl overflow-hidden hover:border-primary-gold/50 transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary-gold">
      <div className="relative h-44 bg-[#252922] flex items-center justify-center">{photo ? <Image src={mediaUrl(photo)} alt={workplace.name} fill sizes="320px" className="object-cover transition-transform duration-500 group-hover:scale-105" /> : <Store size={36} className="text-primary-gold/50" />}</div>
      <div className="p-5"><h3 className="text-lg font-semibold leading-tight mb-3 break-words">{workplace.name}</h3><p className="flex items-start gap-1.5 text-sm text-text-secondary min-h-10"><MapPin size={15} className="shrink-0 mt-1" /><span className="line-clamp-2">{workplace.address || workplace.city || 'Consulta la ubicación'}</span></p>
        <div className="border-t border-white/10 pt-4 mt-4 flex items-center justify-between gap-3"><span className="text-xs text-text-secondary">{(workplace.reviewsCount || workplace.reviews) > 0 ? `★ ${workplace.rating.toFixed(1)} · ${workplace.reviewsCount || workplace.reviews} reseñas` : 'Conoce a sus profesionales'}</span><ArrowUpRight size={19} className="text-primary-gold shrink-0" /></div>
      </div>
    </button>
  );
}
