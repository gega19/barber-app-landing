'use client';

import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import axios from 'axios';
import { localDateYmd } from '@/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { appApi, TopBarber, Service, PaymentMethod, mediaUrl } from '@/lib/api';
import { analytics } from '@/lib/analytics';
import ServiceSelector from '@/components/booking/ServiceSelector';
import AvailabilitySelector from '@/components/booking/AvailabilitySelector';
import GuestForm from '@/components/booking/GuestForm';
import PaymentMethodSelector from '@/components/booking/PaymentMethodSelector';
import { ChevronLeft, ChevronRight, Calendar, User, ShoppingBag, CheckCircle2, CreditCard } from 'lucide-react';

const isMobileDevice = () => {
    if (typeof window === 'undefined') return false;
    return /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
};

export default function BookingPage() {
    const { barberId } = useParams<{ barberId: string }>();
    return <BookingFlow key={barberId} barberId={barberId} />;
}

function BookingFlow({ barberId }: { barberId: string }) {

    // State
    const [step, setStep] = useState(0); // 0: Welcome, 1: Service, 2: Availability, 3: Guest Info, 4: Payment, 5: Summary, 6: Success
    const [barber, setBarber] = useState<TopBarber | null>(null);
    const [services, setServices] = useState<Service[]>([]);
    const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
    const [loading, setLoading] = useState(true);

    // Selection state
    const [selectedServiceId, setSelectedServiceId] = useState<string | null>(null);
    const [selectedDate, setSelectedDate] = useState<string>(localDateYmd());
    const [selectedTime, setSelectedTime] = useState<string | null>(null);
    const [guestName, setGuestName] = useState('');
    const [guestPhone, setGuestPhone] = useState('');
    const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const submittingRef = useRef(false);
    const [errorMessage, setErrorMessage] = useState<string | null>(null);
    const [createdAppointmentId, setCreatedAppointmentId] = useState<string | null>(null);

    const loadData = useCallback(async () => {
        try {
            setLoading(true);
            setErrorMessage(null);
            const [barberData, servicesData, paymentsData] = await Promise.all([
                appApi.getBarberById(barberId),
                appApi.getBarberServices(barberId),
                appApi.getPaymentMethods(barberId),
            ]);
            setBarber(barberData);
            setServices(servicesData);
            setPaymentMethods(paymentsData);
        } catch (error) {
            console.error('Error loading booking data:', error);
            setErrorMessage('No pudimos cargar los datos de reserva. Revisa tu conexión e intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    }, [barberId]);

    useEffect(() => {
        loadData();
        analytics.trackPageView(`/booking/${barberId}`);
    }, [barberId, loadData]);

    const selectedService = useMemo(
        () => services.find(s => s.id === selectedServiceId),
        [services, selectedServiceId]
    );

    const handleNext = (overrideId?: string) => {
        setErrorMessage(null);
        if (step === 1 && !selectedServiceId && !overrideId) {
            setErrorMessage('Por favor selecciona un servicio');
            return;
        }
        if (step === 2 && (!selectedDate || !selectedTime)) {
            setErrorMessage('Por favor selecciona fecha y hora');
            return;
        }
        if (step === 3 && (guestName.trim().length < 2 || !/^\+?[\d\s().-]+$/.test(guestPhone.trim()) || guestPhone.replace(/\D/g, '').length < 7 || guestPhone.replace(/\D/g, '').length > 15)) {
            setErrorMessage('Escribe tu nombre y un teléfono válido con código de país.');
            return;
        }
        if (step === 4 && !selectedPaymentMethodId && !overrideId) {
            setErrorMessage('Por favor selecciona un método de pago');
            return;
        }
        setStep(prev => prev + 1);
        window.scrollTo(0, 0);
    };

    const handleBack = () => {
        setErrorMessage(null);
        setStep(prev => prev - 1);
        window.scrollTo(0, 0);
    };

    const handleOpenInApp = () => {
        const appUrl = `bartop://app/booking/${barberId}`;
        window.location.href = appUrl;
    };

    const handleConfirm = async () => {
        if (submittingRef.current || !barber || !selectedServiceId || !selectedDate || !selectedTime || !guestName.trim() || !guestPhone.trim() || !selectedPaymentMethodId) return;

        try {
            submittingRef.current = true;
            setErrorMessage(null);
            setIsSubmitting(true);

            const appointment = await appApi.createAppointment({
                barberId: barber.id,
                serviceId: selectedServiceId || undefined,
                date: selectedDate,
                time: selectedTime,
                paymentMethod: selectedPaymentMethodId,
                clientName: guestName.trim(),
                clientPhone: guestPhone.trim(),
            });

            setCreatedAppointmentId(appointment.id);
            setStep(6);
            analytics.trackEvent('appointment_created_guest', 'engagement', { barberId: barber.id });
        } catch (error) {
            console.error('Error creating appointment:', error);
            const message = axios.isAxiosError<{ message?: string }>(error) ? error.response?.data?.message : undefined;
            setErrorMessage(message || 'No pudimos agendar tu cita. Por favor intenta nuevamente.');
            if (axios.isAxiosError(error) && error.response?.status === 409) {
                setSelectedTime(null);
                setStep(2);
            }
        } finally {
            submittingRef.current = false;
            setIsSubmitting(false);
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background-dark flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-primary-gold" />
            </div>
        );
    }

    if (!barber || errorMessage && step === 0) {
        return (
            <div className="min-h-screen bg-background-dark flex flex-col items-center justify-center p-4">
                <h2 className="text-2xl font-bold text-primary-gold mb-4">{errorMessage || 'Barbero no encontrado'}</h2>
                <button onClick={loadData} className="text-primary-gold underline mb-4">Reintentar</button>
                <Link href="/" className="text-text-secondary hover:text-text-primary underline">
                    Volver al inicio
                </Link>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-background-dark via-background-card to-background-dark text-text-primary pb-24">
            {/* ProgressBar */}
            <div className="fixed top-0 left-0 w-full h-1.5 bg-background-dark/50 backdrop-blur-md z-50">
                <div
                    className="h-full bg-gradient-to-r from-primary-gold to-primary-gold-bright transition-all duration-700 ease-out"
                    style={{ width: `${(step / 6) * 100}%` }}
                />
            </div>

            <div className="container mx-auto px-4 pt-12 pb-24 max-w-2xl">
                {/* Header Profile - Hidden on Welcome Step */}
                {step > 0 && step < 6 && (
                    <div className="flex items-center gap-4 mb-8 bg-background-card/30 p-4 rounded-2xl border border-border-gold/20 backdrop-blur-md animate-in fade-in slide-in-from-top-4 duration-500">
                        <div className="relative w-16 h-16 rounded-full overflow-hidden border-2 border-primary-gold">
                            <Image
                                src={barber.avatar || barber.image ? mediaUrl((barber.avatar || barber.image)!) : `https://ui-avatars.com/api/?name=${encodeURIComponent(barber.name)}&background=C9A961&color=0F0F0F`}
                                alt={barber.name}
                                fill
                                className="object-cover"
                            />
                        </div>
                        <div>
                            <h1 className="text-xl font-bold text-text-primary">{barber.name}</h1>
                            <p className="text-sm text-text-secondary">{barber.specialties?.join(', ') || 'Barbero Profesional'}</p>
                        </div>
                    </div>
                )}

                {errorMessage && <div role="alert" className="mb-6 p-4 rounded-2xl border border-red-400/40 bg-red-400/10 text-red-200">{errorMessage}</div>}
                {/* Steps Container */}
                <div className="bg-background-card border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl min-h-[450px] transition-all duration-500 hover:border-border-gold/50">

                    {step === 0 && (
                        <div className="py-4">
                            <p className="text-xs text-primary-gold uppercase tracking-widest mb-7">Tu próxima cita</p>
                            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight mb-3">Reserva con {barber.name}</h1>
                            <p className="text-text-secondary leading-relaxed mb-8">Elige un servicio, encuentra tu horario y completa tus datos. Puedes reservar como invitado.</p>
                            <button onClick={() => setStep(1)} className="w-full py-4 px-6 rounded-2xl bg-primary-gold text-text-dark font-semibold flex items-center justify-center gap-2">Elegir servicio <ChevronRight size={20} /></button>
                            {isMobileDevice() && <button onClick={handleOpenInApp} className="w-full py-4 mt-3 text-text-secondary text-sm">Abrir en la app de Bartop ↗</button>}
                            <p className="text-sm text-text-secondary mt-6">La reserva no realiza cobros automáticos.</p>
                        </div>
                    )}

                    {step === 1 && (
                        <ServiceSelector
                            currencySymbol={barber.priceCurrencySymbol || '$'}
                            services={services}
                            selectedServiceId={selectedServiceId}
                            onServiceSelect={(id) => {
                                setSelectedServiceId(id);
                                handleNext(id);
                            }}
                        />
                    )}

                    {step === 2 && (
                        <AvailabilitySelector
                            barberId={barberId}
                            selectedDate={selectedDate}
                            selectedTime={selectedTime}
                            onDateChange={(date) => { setSelectedDate(date); setSelectedTime(null); }}
                            onTimeSelect={setSelectedTime}
                        />
                    )}

                    {step === 3 && (
                        <GuestForm
                            name={guestName}
                            phone={guestPhone}
                            onNameChange={setGuestName}
                            onPhoneChange={setGuestPhone}
                        />
                    )}

                    {step === 4 && (
                        <PaymentMethodSelector
                            paymentMethods={paymentMethods}
                            selectedMethodId={selectedPaymentMethodId}
                            onMethodSelect={(id) => {
                                setSelectedPaymentMethodId(id);
                            }}
                        />
                    )}

                    {step === 5 && (
                        <div className="space-y-6">
                            <h3 className="text-2xl font-bold text-primary-gold mb-4">Resumen de tu cita</h3>
                            <div className="space-y-5 bg-background-dark/40 backdrop-blur-md p-6 sm:p-8 rounded-2xl border border-border-gold/10">
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary-gold/10 rounded-xl">
                                        <ShoppingBag className="text-primary-gold w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-text-secondary uppercase tracking-widest font-semibold">Servicio</p>
                                        <p className="font-bold text-lg">{selectedService?.name || 'Servicio General'}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary-gold/10 rounded-xl">
                                        <Calendar className="text-primary-gold w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-text-secondary uppercase tracking-widest font-semibold">Fecha y Hora</p>
                                        <p className="font-bold text-lg">{selectedDate} a las {selectedTime}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary-gold/10 rounded-xl">
                                        <User className="text-primary-gold w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-text-secondary uppercase tracking-widest font-semibold">Tu Información</p>
                                        <p className="font-bold text-lg">{guestName} ({guestPhone})</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-4">
                                    <div className="p-3 bg-primary-gold/10 rounded-xl">
                                        <CreditCard className="text-primary-gold w-5 h-5" />
                                    </div>
                                    <div>
                                        <p className="text-[10px] text-text-secondary uppercase tracking-widest font-semibold">Método de Pago</p>
                                        <p className="font-bold text-lg">
                                            {paymentMethods.find(p => p.id === selectedPaymentMethodId)?.name || 'Por definir'}
                                        </p>
                                    </div>
                                </div>
                                <div className="border-t border-border-gold/10 pt-6 mt-4 flex justify-between items-center">
                                    <span className="text-text-secondary font-bold uppercase tracking-wide text-xs">TOTAL A PAGAR</span>
                                    <span className="text-3xl font-semibold text-primary-gold shadow-primary-gold/20 drop-shadow-lg">{barber.priceCurrencySymbol || '$'}{selectedService?.price.toFixed(2) ?? '—'}</span>
                                </div>
                            </div>
                            {typeof paymentMethods.find(p => p.id === selectedPaymentMethodId)?.config?.instructions === 'string' && (
                                <div className="p-4 bg-background-card rounded-2xl text-sm">
                                    <h4 className="font-semibold mb-2">Instrucciones de pago del barbero</h4>
                                    <p className="text-text-secondary whitespace-pre-wrap break-words">{String(paymentMethods.find(p => p.id === selectedPaymentMethodId)?.config?.instructions)}</p>
                                </div>
                            )}
                            <div className="p-4 bg-primary-gold/5 rounded-2xl border border-primary-gold/10 text-center">
                                <p className="text-xs text-text-secondary italic">
                                    Consulta las instrucciones del método seleccionado. Esta reserva no realiza ningún cobro automático.
                                </p>
                            </div>
                        </div>
                    )}

                    {step === 6 && (
                        <div className="text-center py-12">
                            <div className="flex justify-center mb-8">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-primary-gold/20 blur-3xl rounded-full" />
                                    <CheckCircle2 className="relative w-24 h-24 text-primary-gold animate-[bounce_2s_infinite]" />
                                </div>
                            </div>
                            <h2 className="text-4xl font-semibold text-text-primary mb-4 tracking-tight">¡Cita Agendada!</h2>
                            <p className="text-text-secondary mb-10 text-lg max-w-md mx-auto leading-relaxed">
                                Tu reserva con <span className="text-primary-gold font-bold">{barber.name}</span> está lista para el <span className="font-bold text-text-primary">{selectedDate}</span> a las <span className="font-bold text-text-primary">{selectedTime}</span>.
                            </p>
                            <p className="text-sm text-text-secondary mb-6">Referencia: {createdAppointmentId}. Estado: pendiente de confirmación del barbero. Guarda estos datos para consultar tu cita.</p>
                            <Link
                                href="/"
                                className="relative group inline-block py-5 px-12 bg-primary-gold text-text-dark font-semibold rounded-xl transition-all duration-500 hover:-translate-y-1 active:scale-95 text-xl overflow-hidden"
                            >
                                <span className="relative z-10">Volver al inicio</span>
                            </Link>
                        </div>
                    )}
                </div>

                {/* Navigation Buttons */}
                {step > 0 && step < 6 && (
                    <div className="flex justify-between mt-10 px-2">
                        <button
                            onClick={handleBack}
                            disabled={isSubmitting}
                            className="px-8 py-4 bg-background-card/50 backdrop-blur-md text-text-secondary rounded-2xl border border-border-gold/20 hover:text-text-primary hover:border-border-gold/50 transition-all flex items-center gap-3 font-bold group"
                        >
                            <ChevronLeft size={20} className="group-hover:-translate-x-1 transition-transform" /> Atrás
                        </button>
                        {step < 5 ? (
                            <button
                                onClick={() => handleNext()}
                                disabled={(step === 1 && !selectedServiceId) || (step === 2 && !selectedTime) || (step === 4 && !selectedPaymentMethodId)}
                                className="relative group px-12 py-5 bg-primary-gold text-text-dark font-semibold rounded-xl transition-all duration-500 flex items-center gap-3 hover:-translate-y-1 active:scale-95 overflow-hidden"
                            >
                                <span className="relative z-10 flex items-center gap-3">
                                    Siguiente <ChevronRight size={22} className="group-hover:translate-x-1.5 transition-transform" />
                                </span>
                            </button>
                        ) : (
                            <button
                                onClick={handleConfirm}
                                disabled={isSubmitting}
                                className="relative group px-12 py-5 bg-primary-gold text-text-dark font-semibold rounded-xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-3 hover:-translate-y-1 active:scale-95 overflow-hidden"
                            >
                                <span className="relative z-10 flex items-center gap-3">
                                    {isSubmitting ? (
                                        <>
                                            <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-text-dark" />
                                            Agendando...
                                        </>
                                    ) : (
                                        <>
                                            Confirmar Cita <CheckCircle2 size={22} />
                                        </>
                                    )}
                                </span>
                            </button>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}
