import { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import AuthSplitLayout from '@/Layouts/AuthSplitLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Button, Input } from "@material-tailwind/react";
import { CheckCircleIcon, EyeIcon, EyeSlashIcon } from '@heroicons/react/24/outline';

export default function Register() {
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
        accepted_terms: false,
    });

    useEffect(() => {
        return () => reset('password', 'password_confirmation');
    }, []);

    // Reglas de seguridad evaluadas en tiempo real
    const passwordChecks = [
        { label: 'Mínimo 8 caracteres', valid: data.password.length >= 8 },
        { label: 'Al menos 1 letra mayúscula (A-Z)', valid: /[A-Z]/.test(data.password) },
        { label: 'Al menos 1 número (0-9)', valid: /[0-9]/.test(data.password) },
        { label: 'Al menos 1 carácter especial (!@#$%...)', valid: /[^A-Za-z0-9]/.test(data.password) },
    ];

    const isPasswordStrong = passwordChecks.every((rule) => rule.valid);
    const passwordsMatch =
        data.password_confirmation.length > 0 && data.password === data.password_confirmation;

    const submit = (e) => {
        e.preventDefault();
        post(route('register'));
    };

    return (
        <AuthSplitLayout
            rightTitle="Crea tu cuenta en menos de 2 minutos"
            rightSubtitle="Prueba AquaRutaTech gratis durante 15 días con el Plan Básico Esencial. Sin tarjetas de crédito ni compromisos."
        >
            <Head title="Crear Cuenta" />

            <div className="mb-6">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                    Crea tu cuenta
                </h1>
                <p className="text-sm text-slate-500 mt-1">
                    Comienza tu prueba gratuita de 15 días hoy mismo
                </p>
            </div>

            <a
                href={route('auth.google.redirect')}
                className="w-full flex items-center justify-center gap-3 px-4 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 bg-white hover:bg-slate-50 transition-all shadow-2xs"
            >
                <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
                    <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 8.9 0 11.1 0 13.5s.6 4.6 1.6 6.5l3.7-2.8z"/>
                    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"/>
                </svg>
                Registrarse con Google
            </a>

            <div className="relative my-5 flex items-center justify-center">
                <div className="border-t border-slate-200 w-full" />
                <span className="bg-white px-3 text-xs text-slate-400 whitespace-nowrap">o regístrate con tu correo</span>
                <div className="border-t border-slate-200 w-full" />
            </div>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Input
                        type="text"
                        label="Nombre completo"
                        size="lg"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        error={Boolean(errors.name)}
                        required
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div>
                    <Input
                        type="email"
                        label="Correo electrónico"
                        size="lg"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        error={Boolean(errors.email)}
                        required
                    />
                    <InputError message={errors.email} className="mt-1" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <Input
                            type={showPassword ? 'text' : 'password'}
                            label="Contraseña"
                            size="lg"
                            value={data.password}
                            onChange={(e) => setData('password', e.target.value)}
                            error={Boolean(errors.password)}
                            icon={
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                                </button>
                            }
                            required
                        />
                        <InputError message={errors.password} className="mt-1" />
                    </div>
                    <div>
                        <Input
                            type={showConfirmPassword ? 'text' : 'password'}
                            label="Confirmar contraseña"
                            size="lg"
                            value={data.password_confirmation}
                            onChange={(e) => setData('password_confirmation', e.target.value)}
                            error={
                                Boolean(errors.password_confirmation) ||
                                (data.password_confirmation.length > 0 && !passwordsMatch)
                            }
                            icon={
                                <button
                                    type="button"
                                    tabIndex={-1}
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    className="text-slate-400 hover:text-slate-600 focus:outline-none"
                                >
                                    {showConfirmPassword ? <EyeSlashIcon className="h-5 w-5" /> : <EyeIcon className="h-5 w-5" />}
                                </button>
                            }
                            required
                        />
                        <InputError message={errors.password_confirmation} className="mt-1" />
                        {data.password_confirmation.length > 0 && !passwordsMatch && (
                            <p className="mt-1 text-[11px] font-medium text-red-600">
                                Las contraseñas no coinciden.
                            </p>
                        )}
                    </div>
                </div>

                {/* Indicador visual de seguridad de contraseña */}
                <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-1.5">
                    <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                        Requisitos de contraseña segura:
                    </p>
                    <ul className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                        {passwordChecks.map((rule) => (
                            <li
                                key={rule.label}
                                className={`flex items-center gap-1.5 text-xs transition-colors ${
                                    rule.valid ? 'text-emerald-700 font-semibold' : 'text-slate-500'
                                }`}
                            >
                                <CheckCircleIcon
                                    className={`h-4 w-4 shrink-0 ${
                                        rule.valid ? 'text-emerald-600' : 'text-slate-300'
                                    }`}
                                />
                                <span>{rule.label}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div>
                    <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600">
                        <Checkbox
                            name="accepted_terms"
                            checked={data.accepted_terms}
                            onChange={(e) => setData('accepted_terms', e.target.checked)}
                        />
                        <span>
                            Acepto los{' '}
                            <a href={route('legal.terms')} target="_blank" className="text-blue-600 font-semibold underline">
                                Términos y Condiciones
                            </a>{' '}
                            y la{' '}
                            <a href={route('legal.privacy')} target="_blank" className="text-blue-600 font-semibold underline">
                                Política de Privacidad
                            </a>.
                        </span>
                    </label>
                    <InputError message={errors.accepted_terms} className="mt-1" />
                </div>

                <Button
                    type="submit"
                    color="blue"
                    fullWidth
                    size="lg"
                    disabled={processing || !isPasswordStrong || !passwordsMatch || !data.accepted_terms}
                    className="rounded-xl capitalize text-sm font-bold shadow-md shadow-blue-500/20"
                >
                    {processing ? 'Creando cuenta...' : 'Crear Cuenta'}
                </Button>
            </form>

            <p className="mt-6 text-center text-xs text-slate-600">
                ¿Ya tienes una cuenta?{' '}
                <Link href={route('login')} className="font-bold text-blue-600 hover:underline">
                    Iniciar Sesión
                </Link>
            </p>
        </AuthSplitLayout>
    );
}