'use client';

import React, { useState, useEffect } from 'react';
import { appApi } from '@/lib/api';
import { Calendar } from 'lucide-react';
import { localDateYmd } from '@/lib/utils';

interface AvailabilitySelectorProps {
    barberId: string;
    selectedDate: string;
    selectedTime: string | null;
    onDateChange: (date: string) => void;
    onTimeSelect: (time: string) => void;
}

export default function AvailabilitySelector({
    barberId,
    selectedDate,
    selectedTime,
    onDateChange,
    onTimeSelect,
}: AvailabilitySelectorProps) {
    const [result, setResult] = useState<{ key: string; slots: string[]; error: boolean } | null>(null);
    const [attempt, setAttempt] = useState(0);

    const requestKey = `${barberId}:${selectedDate}:${attempt}`;
    const loading = Boolean(selectedDate) && result?.key !== requestKey;
    const slots = result?.key === requestKey ? result.slots : [];
    const error = result?.key === requestKey && result.error;

    useEffect(() => {
        let active = true;
        if (!selectedDate) return;
        appApi.getAvailableSlots(barberId, selectedDate)
            .then(slots => { if (active) setResult({ key: requestKey, slots, error: false }); })
            .catch(() => { if (active) setResult({ key: requestKey, slots: [], error: true }); });
        return () => { active = false; };
    }, [selectedDate, barberId, requestKey]);

    const today = localDateYmd();

    return (
        <div className="space-y-8">
            <div className="space-y-4">
                <h3 className="text-2xl font-semibold text-primary-gold tracking-tight">¿Cuándo quieres ir?</h3>
                <div className="relative group">
                    <input
                        aria-label="Fecha de la cita"
                        type="date"
                        min={today}
                        value={selectedDate}
                        onChange={(e) => onDateChange(e.target.value)}
                        className="w-full p-6 bg-background-dark/30 text-text-primary border border-white/15 rounded-2xl focus:outline-none focus:border-primary-gold/50 transition-all duration-500 appearance-none cursor-pointer hover:bg-background-dark/40"
                    />
                    <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-primary-gold/50 group-focus-within:text-primary-gold transition-colors">
                        <Calendar size={22} />
                    </div>
                </div>
            </div>

            <div>
                <h4 className="font-semibold text-text-secondary uppercase tracking-wide text-xs mb-6 flex items-center gap-2 px-2">
                    <span className="w-2 h-2 bg-primary-gold rounded-full animate-pulse" />
                    Horas disponibles
                </h4>
                {loading ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                        {[...Array(8)].map((_, i) => (
                            <div key={i} className="h-14 bg-background-dark/40 border border-border-gold/10 rounded-2xl animate-pulse" />
                        ))}
                    </div>
                ) : error ? (
                    <div role="alert" className="text-center py-8 text-text-secondary">
                        <p>No pudimos cargar los horarios. Revisa tu conexión.</p>
                        <button onClick={() => setAttempt(a => a + 1)} className="mt-3 text-primary-gold underline">Reintentar horarios</button>
                    </div>
                ) : slots.length > 0 ? (
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-4">
                        {slots.map((slot) => (
                            <button
                                key={slot}
                                onClick={() => onTimeSelect(slot)}
                                className={`py-4 rounded-2xl font-semibold transition-all duration-500 transform active:scale-90 ${selectedTime === slot
                                    ? 'bg-primary-gold text-text-dark scale-[1.05] z-10'
                                    : 'bg-background-dark/30 text-text-secondary border border-border-gold/10 hover:border-primary-gold/40 hover:text-text-primary hover:bg-background-dark/50'
                                    }`}
                            >
                                {slot}
                            </button>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 bg-background-dark/20 rounded-2xl border border-dashed border-border-gold/20">
                        <p className="text-text-secondary italic text-sm">
                            No hay turnos disponibles para este día
                        </p>
                    </div>
                )}
            </div>
        </div>
    );
}
