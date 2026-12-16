'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowUpRight, Scissors, MapPin } from 'lucide-react';
import { appApi, TopWorkplace, mediaUrl } from '@/lib/api';
import { analytics } from '@/lib/analytics';
import Button from '../ui/Button';

export default function Hero() {
  const [workplace, setWorkplace] = useState<TopWorkplace | null>(null);
  useEffect(() => {
    let active = true;
    appApi.getTopWorkplaces(1).then(items => { if (active) setWorkplace(items[0] || null); }).catch(() => {});
    return () => { active = false; };
  }, []);
  const photo = workplace?.banner || workplace?.image;
  return (
    <section className="relative overflow-hidden border-b border-white/[.07]">
      <div className="container mx-auto px-5 py-12 md:py-20 lg:py-24 grid lg:grid-cols-[1.05fr_1fr] gap-12 lg:gap-20 items-center">
        <div className="max-w-xl">
          <p className="text-primary-gold text-xs font-semibold tracking-[.22em] uppercase mb-7">Barberos · Barberías · Tu estilo</p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold tracking-[-.06em] leading-[1.04] mb-7">Un buen <span className="text-primary-gold">corte</span><br />empieza aquí.</h1>
          <p className="text-text-secondary text-lg leading-relaxed max-w-md mb-9">Encuentra un profesional que entienda tu estilo. Explora sus trabajos, consulta sus servicios y elige cuándo ir.</p>
          <div className="flex flex-wrap gap-4 items-center">
            <Button href="#professionals" size="lg" className="gap-3">Encuentra tu barbero <ArrowUpRight size={20} /></Button>
            <a href="#how-it-works" className="text-sm font-medium inline-flex items-center gap-2 py-3">Así funciona <ArrowDown size={16} /></a>
          </div>
          <p className="text-sm text-text-secondary mt-4">Reserva desde la web, también como invitado.</p>
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-wrap gap-x-5 gap-y-3 text-sm text-text-secondary">
            <span>Lleva Bartop contigo</span>
            <a className="hover:text-text-primary underline underline-offset-4" href="https://apps.apple.com/us/app/bartop/id6760563633" onClick={() => analytics.trackClick('appstore_button_hero')}>iOS ↗</a>
            <a className="hover:text-text-primary underline underline-offset-4" href="https://play.google.com/store/apps/details?id=com.bartop.app&hl=es_VE" onClick={() => analytics.trackClick('playstore_button_hero')}>Android ↗</a>
          </div>
        </div>
        <div className="relative">
          <div className="relative min-h-[350px] sm:min-h-[450px] rounded-[2rem] overflow-hidden bg-[#252922] border border-white/10">
            {photo ? <Image src={mediaUrl(photo)} alt={workplace?.name || 'Barbería en Bartop'} fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" /> : <div className="absolute inset-0 flex items-center justify-center"><Scissors size={100} strokeWidth={.7} className="text-primary-gold/30" /></div>}
            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/5 to-black/10" />
            <span className="absolute left-6 top-6 px-3 py-2 rounded-full bg-black/40 backdrop-blur-md text-white text-xs border border-white/20">Encuentra tu lugar</span>
            <div className="absolute bottom-0 inset-x-0 p-7 sm:p-9">
              <p className="text-primary-gold text-xs tracking-widest uppercase mb-3">Cada estilo tiene su lugar</p>
              <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">{workplace?.name || 'Tu próxima barbería favorita.'}</h2>
              {workplace?.city && <p className="flex items-center gap-2 text-sm text-white/70 mb-5"><MapPin size={16} />{workplace.city}</p>}
              <Link href={workplace ? `/workplace/${workplace.id}` : '#professionals'} className="inline-flex items-center gap-2 text-sm font-semibold text-white">Conoce al equipo <ArrowUpRight size={18} /></Link>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-4 text-xs text-text-secondary px-2"><span>El estilo lo eliges tú.</span><span>El próximo paso, en Bartop.</span></div>
        </div>
      </div>
    </section>
  );
}
