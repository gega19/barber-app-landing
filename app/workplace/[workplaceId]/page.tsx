'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { appApi, TopBarber, TopWorkplace } from '@/lib/api';
import { MapPin, Scissors } from 'lucide-react';

export default function WorkplacePage() {
  const { workplaceId } = useParams<{ workplaceId: string }>();
  const [workplace, setWorkplace] = useState<TopWorkplace | null>(null);
  const [barbers, setBarbers] = useState<TopBarber[]>([]);
  const [resolvedKey, setResolvedKey] = useState<string | null>(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  const requestKey = `${workplaceId}:${attempt}`;
  const loading = resolvedKey !== requestKey;

  useEffect(() => {
    let active = true;
    Promise.all([appApi.getWorkplaceById(workplaceId), appApi.getBarbersByWorkplace(workplaceId)])
      .then(([shop, team]) => { if (active) { setWorkplace(shop); setBarbers(team); setError(false); } })
      .catch(() => { if (active) setError(true); })
      .finally(() => { if (active) setResolvedKey(requestKey); });
    return () => { active = false; };
  }, [workplaceId, requestKey]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 min-h-[70vh]">
      <Link href="/#professionals" className="text-primary-gold">← Volver a profesionales</Link>
      {loading ? <p role="status" className="py-12 text-text-secondary">Cargando barbería…</p> : error || !workplace ? (
        <div role="alert" className="py-12">
          <h1 className="text-2xl font-bold mb-4">No pudimos cargar esta barbería</h1>
          <button onClick={() => setAttempt(a => a + 1)} className="text-primary-gold underline">Reintentar</button>
        </div>
      ) : (
        <>
          <header className="py-10">
            <h1 className="text-3xl font-bold mb-3">{workplace.name}</h1>
            {(workplace.address || workplace.city) && <p className="flex gap-2 text-text-secondary"><MapPin size={20} />{[workplace.address, workplace.city].filter(Boolean).join(' · ')}</p>}
          </header>
          <h2 className="text-xl font-semibold mb-2">Elige tu barbero</h2>
          <p className="text-text-secondary mb-6">Consulta sus servicios y horarios. Puedes reservar como invitado.</p>
          {barbers.length === 0 ? (
            <div className="rounded-2xl bg-background-card p-8 text-text-secondary">Esta barbería todavía no tiene barberos disponibles para reservar. <Link href="/#professionals" className="text-primary-gold underline">Explora otros profesionales</Link>.</div>
          ) : (
            <div className="space-y-4">
              {barbers.map(barber => (
                <Link key={barber.id} href={`/booking/${barber.id}`} className="flex items-center gap-4 p-5 rounded-2xl bg-background-card border border-border-gold/30 hover:border-primary-gold transition-colors">
                  <Scissors className="text-primary-gold shrink-0" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-lg font-semibold break-words">{barber.name}</h3>
                    <p className="text-text-secondary text-sm">{barber.specialty || barber.specialties?.join(', ') || 'Barbero profesional'}</p>
                  </div>
                  <span className="text-primary-gold font-semibold shrink-0">Reservar →</span>
                </Link>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
