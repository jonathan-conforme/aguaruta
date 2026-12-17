import { useEffect, useState } from 'react';
import Checkbox from '@/Components/Checkbox';
import InputError from '@/Components/InputError';
import AuthSplitLayout from '@/Layouts/AuthSplitLayout';
import { Head, Link, useForm, usePage } from '@inertiajs/react';
import { Button, Input } from "@material-tailwind/react";
import WarningIcon from '@mui/icons-material/Warning';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';

const focusRing =
    'focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2';

function ModeTab({ active, onClick, children }) {
    return (
        <button
            type="button"
            aria-pressed={active}
            onClick={onClick}
            className={`flex-1 rounded-lg px-3 py-2.5 text-[13px] font-semibold transition-all duration-200 ${focusRing} ${
                active
                    ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200'
                    : 'text-slate-500 hover:text-slate-800 active:scale-[0.98]'
            }`}
        >
            {children}
        </button>
    );
}

function Spinner() {
    return (
        <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z" />
        </svg>
    );
}

export default function Login({ status, canResetPassword, error_message }) {
    const [showRucField, setShowRucField] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const { flash } = usePage().props;

    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        login_mode: 'admin',
        company_ruc: '',
        email: '',
        password: '',
        remember: false,
    });

    const mensajeDeError = error_message || flash?.error;

    useEffect(() => {
        if (errors.company_ruc) {
            setShowRucField(true);
            setData('login_mode', 'empleado');
        }
        return () => reset('password');
    }, [errors.company_ruc]);

    const handleModeChange = (isEmpleado) => {
        setShowRucField(isEmpleado);
        clearErrors();
        setData((prev) => ({
            ...prev,
            login_mode: isEmpleado ? 'empleado' : 'admin',
            company_ruc: isEmpleado ? prev.company_ruc : '',
        }));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('login'));
    };

    return (
        <AuthSplitLayout>
            <Head title="Iniciar Sesión" />

            {/* Encabezado */}
            <div className="mb-6">
                <h1 className="text-2xl sm:text-[28px] font-bold text-slate-900 tracking-tight leading-tight">
                    Bienvenido de nuevo
                </h1>
                <p className="text-sm text-slate-500 mt-1.5">
                    Ingresa a tu cuenta de AquaRutaTech
                </p>
            </div>

            {/* Mensajes globales */}
            {status && status !== 'duplicate' && (
                <div
                    role="status"
                    className="mb-4 p-3.5 text-sm font-medium text-emerald-800 bg-emerald-50 rounded-xl border border-emerald-200"
                >
                    {status}
                </div>
            )}

            {mensajeDeError && (
                <div
                    role="alert"
                    className="flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-800 px-3.5 py-3 rounded-xl mb-4 text-sm font-medium"
                >
                    <WarningIcon className="text-red-500 shrink-0 mt-px" fontSize="small" />
                    <span>{mensajeDeError}</span>
                </div>
            )}

            {/* Selector de modo */}
            <div
                role="group"
                aria-label="Tipo de acceso"
                className="mb-5 flex gap-1 rounded-xl bg-slate-100 p-1"
            >
                <ModeTab active={!showRucField} onClick={() => handleModeChange(false)}>
                    Administrador
                </ModeTab>
                <ModeTab active={showRucField} onClick={() => handleModeChange(true)}>
                    Repartidor / Empleado
                </ModeTab>
            </div>

            {/* Formulario */}
            <form onSubmit={submit} className="space-y-4" noValidate>
                {showRucField && (
                    <div>
                        <Input
                            id="company_ruc"
                            type="text"
                            inputMode="numeric"
                            maxLength={13}
                            label="RUC de la Empresa (Obligatorio)"
                            size="lg"
                            color="blue"
                            value={data.company_ruc}
                            onChange={(e) => setData('company_ruc', e.target.value.replace(/\D/g, ''))}
                            error={Boolean(errors.company_ruc)}
                            aria-invalid={Boolean(errors.company_ruc)}
                        />
                        <InputError message={errors.company_ruc} className="mt-1.5" />
                    </div>
                )}

                <div>
                    <Input
                        id="email"
                        type={showRucField ? 'text' : 'email'}
                        label={showRucField ? 'Cédula o Correo Electrónico' : 'Correo Electrónico'}
                        size="lg"
                        color="blue"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        error={Boolean(errors.email)}
                        aria-invalid={Boolean(errors.email)}
                        autoComplete="username"
                    />
                    <InputError message={errors.email} className="mt-1.5" />
                </div>

                <div>
                    <Input
                        id="password"
                        type={showPassword ? 'text' : 'password'}
                        label="Contraseña"
                        size="lg"
                        color="blue"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={Boolean(errors.password)}
                        aria-invalid={Boolean(errors.password)}
                        autoComplete="current-password"
                        icon={
                            <button
                                type="button"
                                onClick={() => setShowPassword((v) => !v)}
                                aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
                                aria-pressed={showPassword}
                                className={`flex h-8 w-8 items-center justify-center rounded-full text-slate-400 transition-colors hover:text-slate-700 ${focusRing}`}
                            >
                                {showPassword
                                    ? <VisibilityOffIcon fontSize="small" />
                                    : <VisibilityIcon fontSize="small" />}
                            </button>
                        }
                    />
                    <InputError message={errors.password} className="mt-1.5" />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm">
                    <label className="flex items-center cursor-pointer py-1.5 select-none">
                        <Checkbox
                            name="remember"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                        />
                        <span className="ms-2 text-slate-600">Recordarme</span>
                    </label>

                    {canResetPassword && (
                        <Link
                            href={route('password.request')}
                            className={`rounded font-semibold text-blue-700 hover:text-blue-900 hover:underline ${focusRing}`}
                        >
                            ¿Olvidaste tu contraseña?
                        </Link>
                    )}
                </div>

                <Button
                    type="submit"
                    color="blue"
                    fullWidth
                    size="lg"
                    disabled={processing}
                    aria-busy={processing}
                    className={`flex items-center justify-center gap-2 rounded-xl normal-case text-sm font-bold tracking-wide shadow-md shadow-blue-500/25 transition-all duration-200 hover:shadow-lg hover:shadow-blue-500/30 active:scale-[0.99] ${focusRing}`}
                >
                    {processing && <Spinner />}
                    {processing ? 'Ingresando...' : 'Iniciar Sesión'}
                </Button>
            </form>

            {/* OAuth Google: visible solo para Administradores */}
            {!showRucField && (
                <>
                    <div className="my-5 flex items-center gap-3" role="separator">
                        <div className="h-px flex-1 bg-slate-200" />
                        <span className="text-xs text-slate-500 whitespace-nowrap">o continúa con</span>
                        <div className="h-px flex-1 bg-slate-200" />
                    </div>

                    <a
                        href={route('auth.google.redirect')}
                        className={`w-full flex items-center justify-center gap-3 px-4 py-3 border border-slate-300 rounded-xl text-sm font-semibold text-slate-700 bg-white shadow-sm transition-all duration-200 hover:bg-slate-50 hover:border-slate-400 active:scale-[0.99] ${focusRing}`}
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24" aria-hidden="true">
                            <path fill="#EA4335" d="M12 5c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.3 1.7 14.8 1 12 1 7.4 1 3.5 3.6 1.6 7.4l3.7 2.8C6.2 7.2 8.9 5 12 5z"/>
                            <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.5h6.5c-.3 1.5-1.1 2.8-2.4 3.6l3.7 2.9c2.2-2 3.7-5 3.7-8.7z"/>
                            <path fill="#FBBC05" d="M5.3 14.8c-.2-.8-.4-1.6-.4-2.5s.2-1.7.4-2.5L1.6 7C.6 8.9 0 11.1 0 13.5s.6 4.6 1.6 6.5l3.7-2.8z"/>
                            <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-3l-3.7-2.9c-1.1.7-2.5 1.2-4.3 1.2-3.1 0-5.8-2.1-6.7-5l-3.7 2.8C3.5 21.4 7.4 24 12 24z"/>
                        </svg>
                        Continuar con Google
                    </a>

                    <div className="mt-6 rounded-xl border border-blue-100 bg-blue-50/60 px-4 py-3 text-center">
                        <p className="text-sm text-slate-600">
                            ¿Aún no tienes una cuenta?{' '}
                            <Link
                                href={route('register')}
                                className={`rounded font-bold text-blue-700 hover:text-blue-900 hover:underline ${focusRing}`}
                            >
                                Crear cuenta gratis (15 días)
                            </Link>
                        </p>
                    </div>
                </>
            )}
        </AuthSplitLayout>
    );
}