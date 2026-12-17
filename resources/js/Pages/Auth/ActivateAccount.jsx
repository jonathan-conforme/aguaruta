import { useState, useMemo } from 'react';
import AuthSplitLayout from '@/Layouts/AuthSplitLayout';
import InputError from '@/Components/InputError';
import Checkbox from '@/Components/Checkbox';
import { Head, useForm } from '@inertiajs/react';
import { Button, Input } from "@material-tailwind/react";
import {
    CheckCircleIcon,
    XCircleIcon,
    EyeIcon,
    EyeSlashIcon,
} from "@heroicons/react/24/outline";

export default function ActivateAccount({ token, email, companyName }) {
    const [showPassword, setShowPassword] = useState(false);

    const { data, setData, post, processing, errors } = useForm({
        token,
        name: '',
        password: '',
        password_confirmation: '',
        accepted_terms: false,
    });

    // Reglas de contraseña en tiempo real
    const passwordRules = useMemo(() => {
        const pwd = data.password || '';
        return [
            {
                label: 'Más de 8 caracteres (mínimo 8)',
                valid: pwd.length >= 8,
            },
            {
                label: 'Al menos una letra mayúscula (A-Z)',
                valid: /[A-Z]/.test(pwd),
            },
            {
                label: 'Al menos un número (0-9)',
                valid: /\d/.test(pwd),
            },
            {
                label: 'Al menos un carácter especial (!@#$%^&*._-)',
                valid: /[^A-Za-z0-9]/.test(pwd),
            },
        ];
    }, [data.password]);

    const allRulesMet = passwordRules.every((rule) => rule.valid);
    const passwordsMatch =
        data.password_confirmation.length > 0 &&
        data.password === data.password_confirmation;

    const submit = (e) => {
        e.preventDefault();
        if (!allRulesMet || !passwordsMatch) return;
        post(route('account.activate.store'));
    };

    return (
        <AuthSplitLayout
            rightTitle={`Activa tu cuenta para ${companyName}`}
            rightSubtitle="Define tu contraseña personal segura para administrar tu distribuidora en AquaRutaTech."
        >
            <Head title="Activar Cuenta" />

            <div className="mb-6">
                <h1 className="text-2xl font-extrabold text-slate-900">Activación de Administrador</h1>
                <p className="text-xs text-slate-500 mt-1">
                    Cuenta asociada a: <strong>{email}</strong>
                </p>
            </div>

            <form onSubmit={submit} className="space-y-4">
                <div>
                    <Input
                        type="text"
                        label="Tu nombre completo"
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
                        type={showPassword ? 'text' : 'password'}
                        label="Nueva contraseña segura"
                        size="lg"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        error={Boolean(errors.password)}
                        icon={
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="text-slate-400 hover:text-slate-600 focus:outline-none"
                                tabIndex={-1}
                            >
                                {showPassword ? (
                                    <EyeSlashIcon className="h-5 w-5" />
                                ) : (
                                    <EyeIcon className="h-5 w-5" />
                                )}
                            </button>
                        }
                        required
                    />
                    <InputError message={errors.password} className="mt-1" />

                    {/* Checklist de requisitos en tiempo real */}
                    <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                        <p className="text-[11px] font-bold text-slate-600 uppercase tracking-wide">
                            Requisitos de la contraseña
                        </p>
                        {passwordRules.map((rule, index) => (
                            <div
                                key={index}
                                className={`flex items-center gap-2 text-xs transition-colors ${
                                    rule.valid ? 'text-emerald-600 font-medium' : 'text-slate-400'
                                }`}
                            >
                                {rule.valid ? (
                                    <CheckCircleIcon className="h-4 w-4 shrink-0 text-emerald-500" />
                                ) : (
                                    <XCircleIcon className="h-4 w-4 shrink-0 text-slate-300" />
                                )}
                                <span>{rule.label}</span>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <Input
                        type={showPassword ? 'text' : 'password'}
                        label="Confirmar contraseña"
                        size="lg"
                        value={data.password_confirmation}
                        onChange={(e) => setData('password_confirmation', e.target.value)}
                        error={data.password_confirmation.length > 0 && !passwordsMatch}
                        required
                    />
                    {data.password_confirmation.length > 0 && !passwordsMatch && (
                        <p className="text-xs text-red-600 mt-1">
                            Las contraseñas no coinciden.
                        </p>
                    )}
                </div>

                <label className="flex items-start gap-2 cursor-pointer text-xs text-slate-600">
                    <Checkbox
                        name="accepted_terms"
                        checked={data.accepted_terms}
                        onChange={(e) => setData('accepted_terms', e.target.checked)}
                    />
                    <span>Acepto los Términos y Condiciones y la Política de Privacidad.</span>
                </label>
                <InputError message={errors.accepted_terms || errors.token} className="mt-1" />

                <Button
                    type="submit"
                    color="blue"
                    fullWidth
                    size="lg"
                    disabled={processing || !allRulesMet || !passwordsMatch}
                    className="rounded-xl capitalize font-bold"
                >
                    {processing ? 'Activando...' : 'Activar Cuenta y Continuar'}
                </Button>
            </form>
        </AuthSplitLayout>
    );
}
