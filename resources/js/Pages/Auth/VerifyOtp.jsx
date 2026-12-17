import React, { useEffect, useRef, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import ApplicationLogo from '@/Components/ApplicationLogo';

export default function VerifyOtp({ email, cooldown = 0, status }) {
    const [digits, setDigits] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(cooldown);
    const [resending, setResending] = useState(false);
    const inputsRef = useRef([]);

    const { data, setData, post, processing, errors } = useForm({
        code: '',
    });

    useEffect(() => {
        setTimer(cooldown);
    }, [cooldown]);

    useEffect(() => {
        setData('code', digits.join(''));
    }, [digits]);

    useEffect(() => {
        if (timer <= 0) return;
        const interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
        return () => clearInterval(interval);
    }, [timer]);

    const handleChange = (index, value) => {
        const clean = value.replace(/\D/g, '');
        if (!clean) {
            const updated = [...digits];
            updated[index] = '';
            setDigits(updated);
            return;
        }

        if (clean.length > 1) {
            const pasted = clean.slice(0, 6).split('');
            const updated = [...digits];
            pasted.forEach((char, idx) => {
                if (index + idx < 6) updated[index + idx] = char;
            });
            setDigits(updated);
            const nextIndex = Math.min(index + pasted.length, 5);
            inputsRef.current[nextIndex]?.focus();
            return;
        }

        const updated = [...digits];
        updated[index] = clean;
        setDigits(updated);

        if (index < 5) {
            inputsRef.current[index + 1]?.focus();
        }
    };

    const handleKeyDown = (index, e) => {
        if (e.key === 'Backspace' && !digits[index] && index > 0) {
            inputsRef.current[index - 1]?.focus();
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        post(route('verification.otp.verify'));
    };

    const handleResend = () => {
        if (timer > 0 || resending) return;

        setResending(true);
        router.post(
            route('verification.otp.resend'),
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setTimer(60);
                    setDigits(['', '', '', '', '', '']);
                    inputsRef.current[0]?.focus();
                },
                onFinish: () => {
                    setResending(false);
                },
            }
        );
    };

    return (
        <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
            <Head title="Verificar correo - AquaRutaTech" />

            {/* Panel izquierdo (PC / Escritorio) con ApplicationLogo */}
            <div className="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-blue-600 via-blue-700 to-sky-900 text-white p-12 flex-col justify-between relative overflow-hidden">
                <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-white/5 blur-2xl pointer-events-none" />
                <div className="absolute -bottom-24 -left-24 w-96 h-96 rounded-full bg-sky-400/10 blur-2xl pointer-events-none" />

                <div className="relative z-10 flex items-center gap-4">
                    <ApplicationLogo className="[&>div>div>div]:w-16 [&>div>div>div]:h-16 [&>div>div>div]:p-1.5 shadow-lg rounded-full" />
                    <div>
                        <span className="text-2xl font-extrabold tracking-tight text-white">
                            AquaRuta<span className="text-sky-200">Tech</span>
                        </span>
                        <p className="text-xs text-blue-100/80 font-medium">
                            Gestión inteligente para distribuidoras de agua
                        </p>
                    </div>
                </div>

                <div className="relative z-10 my-auto py-8">
                    <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white/15 text-white border border-white/25 backdrop-blur-sm">
                        <svg className="w-4 h-4 text-sky-200" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
                        </svg>
                        Seguridad SaaS • Verificación de Cuenta
                    </span>

                    <h1 className="mt-5 text-3xl xl:text-4xl font-bold leading-tight">
                        Protegemos tu distribuidora desde el primer minuto
                    </h1>
                    <p className="mt-3 text-blue-100/85 text-base max-w-lg">
                        Confirma tu correo electrónico para activar tus 15 días de prueba gratuita en el plan Básico Esencial.
                    </p>

                    <div className="mt-8 grid grid-cols-3 gap-3 max-w-lg">
                        <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-4 text-center">
                            <div className="mx-auto w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-sky-200 mb-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                                </svg>
                            </div>
                            <p className="text-xs font-bold text-white">1. Código enviado</p>
                            <p className="text-[11px] text-blue-100/75 mt-0.5">Revisa tu correo</p>
                        </div>

                        <div className="rounded-2xl bg-white text-slate-900 shadow-xl p-4 text-center ring-2 ring-sky-300">
                            <div className="mx-auto w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center mb-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                                </svg>
                            </div>
                            <p className="text-xs font-bold text-blue-700">2. Validación OTP</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">Válido por 5 min</p>
                        </div>

                        <div className="rounded-2xl bg-white/10 border border-white/20 backdrop-blur-sm p-4 text-center">
                            <div className="mx-auto w-10 h-10 rounded-full bg-emerald-400/20 text-emerald-300 flex items-center justify-center mb-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <p className="text-xs font-bold text-white">3. Cuenta lista</p>
                            <p className="text-[11px] text-blue-100/75 mt-0.5">Configura tu empresa</p>
                        </div>
                    </div>
                </div>

                <p className="relative z-10 text-xs text-blue-200/70">
                    © {new Date().getFullYear()} AquaRutaTech • Todos los derechos reservados
                </p>
            </div>

            {/* Panel derecho (Formulario OTP - Responsive Mobile & Desktop) */}
            <div className="w-full lg:w-1/2 flex-1 flex items-center justify-center p-4 sm:p-8 lg:p-12">
                <div className="w-full max-w-md bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-8">
                    <div className="flex flex-col items-center lg:hidden mb-5">
                        <ApplicationLogo className="[&>div>div>div]:w-16 [&>div>div>div]:h-16 [&>div>div>div]:p-1.5 shadow-sm rounded-full" />
                        <span className="mt-2 text-lg font-extrabold text-slate-900">
                            AquaRuta<span className="text-blue-600">Tech</span>
                        </span>
                    </div>

                    <div className="text-center">
                        <div className="mx-auto w-14 h-14 rounded-full bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center">
                            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 10.5V6.75a4.5 4.5 0 119 0v3.75M3.75 21.75h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H3.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" />
                            </svg>
                        </div>
                        <h2 className="mt-4 text-xl sm:text-2xl font-bold text-slate-900">
                            Verificación de Código
                        </h2>
                        <p className="mt-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
                            Ingresa el código de 6 dígitos (válido por <strong>5 minutos</strong>) que enviamos a{' '}
                            <span className="font-semibold text-slate-900 break-all">{email}</span>
                        </p>
                    </div>

                    {status && (
                        <div
                            role="status"
                            className="mt-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm font-medium text-center flex items-center justify-center gap-2"
                        >
                            <svg className="w-5 h-5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            <span>{status}</span>
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="mt-6 space-y-6">
                        <div>
                            <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
                                {digits.map((digit, index) => (
                                    <input
                                        key={index}
                                        ref={(el) => (inputsRef.current[index] = el)}
                                        type="text"
                                        inputMode="numeric"
                                        autoComplete="one-time-code"
                                        maxLength={6}
                                        value={digit}
                                        onChange={(e) => handleChange(index, e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(index, e)}
                                        autoFocus={index === 0}
                                        aria-label={`Dígito ${index + 1}`}
                                        className="w-full h-12 sm:h-14 text-center text-xl sm:text-2xl font-bold text-slate-900 bg-slate-50/50 border border-slate-300 rounded-xl focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-500/20 outline-none transition"
                                    />
                                ))}
                            </div>
                            {errors.code && (
                                <p className="mt-2.5 text-xs sm:text-sm text-red-600 text-center font-medium">
                                    {errors.code}
                                </p>
                            )}
                        </div>

                        <button
                            type="submit"
                            disabled={processing || data.code.length < 6}
                            className="w-full py-3 sm:py-3.5 px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-sm sm:text-base font-semibold shadow-md shadow-blue-500/20 transition cursor-pointer flex items-center justify-center gap-2"
                        >
                            {processing ? (
                                <>
                                    <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
                                    </svg>
                                    <span>Verificando...</span>
                                </>
                            ) : (
                                <>
                                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                    <span>Verificar y continuar</span>
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-6 text-center text-xs sm:text-sm text-slate-600">
                        ¿No recibiste el código?{' '}
                        <button
                            type="button"
                            onClick={handleResend}
                            disabled={timer > 0 || resending}
                            className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-800 disabled:text-slate-400 cursor-pointer"
                        >
                            <svg
                                className={`w-4 h-4 ${resending ? 'animate-spin' : ''}`}
                                fill="none"
                                viewBox="0 0 24 24"
                                stroke="currentColor"
                                strokeWidth="2"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.023 9.348h4.992v-.001M2.985 19.644v-4.992m0 0h4.992m-4.993 0l3.181 3.183a8.25 8.25 0 0013.803-3.7M4.031 9.865a8.25 8.25 0 0113.803-3.7l3.181 3.182m0-4.991v4.99" />
                            </svg>
                            <span>
                                {resending
                                    ? 'Enviando nuevo código...'
                                    : timer > 0
                                    ? `Reenviar en ${timer}s`
                                    : 'Reenviar código'}
                            </span>
                        </button>
                    </div>

                    <div className="mt-5 pt-4 border-t border-slate-100 text-center">
                        <button
                            type="button"
                            onClick={() => router.post(route('logout'))}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-600 transition cursor-pointer"
                        >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
                            </svg>
                            <span>Usar otro correo electrónico (Cerrar sesión)</span>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}