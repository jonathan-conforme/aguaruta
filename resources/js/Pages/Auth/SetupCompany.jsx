import AuthSplitLayout from '@/Layouts/AuthSplitLayout';
import InputError from '@/Components/InputError';
import { Head, useForm, usePage } from '@inertiajs/react';
import { Button, Input } from "@material-tailwind/react";

export default function SetupCompany({ userName, userEmail, basicPlan }) {
    const { flash } = usePage().props;

    const { data, setData, post, processing, errors } = useForm({
        name: '',
        phone: '',
        whatsapp_number: '',
        email: userEmail || '',
        address: '',
        city: '',
        ruc_number: '',
        logo: null,
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('onboarding.company.store'), { forceFormData: true });
    };

    return (
        <AuthSplitLayout
            rightTitle={`¡Hola, ${userName}!`}
            rightSubtitle={`Activa tu prueba gratuita de 15 días del plan ${basicPlan?.name || 'Básico Esencial'} ($0.00 hoy, luego $${basicPlan?.price || '14.99'}/mes).`}
        >
            <Head title="Configura tu Distribuidora" />

            <div className="mb-5">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-600">Paso 2 de 2</span>
                <h1 className="text-2xl font-extrabold text-slate-900 mt-1">
                    Datos de tu Distribuidora
                </h1>
                <p className="text-xs text-slate-500 mt-1">
                    Crearemos tu espacio de trabajo aislado y activaremos tus 15 días gratuitos.
                </p>
            </div>

            {flash?.status && (
                <div
                    role="status"
                    className="mb-4 flex items-center gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs sm:text-sm font-medium text-emerald-800"
                >
                    <svg className="h-5 w-5 shrink-0 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span>{flash.status}</span>
                </div>
            )}

            <form onSubmit={submit} className="space-y-3.5">
                <div>
                    <Input
                        type="text"
                        label="Nombre comercial de la distribuidora *"
                        size="lg"
                        value={data.name}
                        onChange={(e) => setData('name', e.target.value)}
                        error={Boolean(errors.name)}
                        required
                    />
                    <InputError message={errors.name} className="mt-1" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <Input
                            type="text"
                            label="Teléfono *"
                            size="lg"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            error={Boolean(errors.phone)}
                            required
                        />
                        <InputError message={errors.phone} className="mt-1" />
                    </div>
                    <div>
                        <Input
                            type="text"
                            label="WhatsApp"
                            size="lg"
                            value={data.whatsapp_number}
                            onChange={(e) => setData('whatsapp_number', e.target.value)}
                            error={Boolean(errors.whatsapp_number)}
                        />
                        <InputError message={errors.whatsapp_number} className="mt-1" />
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                        <Input
                            type="text"
                            label="Ciudad *"
                            size="lg"
                            value={data.city}
                            onChange={(e) => setData('city', e.target.value)}
                            error={Boolean(errors.city)}
                            required
                        />
                        <InputError message={errors.city} className="mt-1" />
                    </div>
                    <div>
                        <Input
                            type="text"
                            label="RUC (Opcional ahora)"
                            size="lg"
                            maxLength={13}
                            value={data.ruc_number}
                            onChange={(e) => setData('ruc_number', e.target.value)}
                            error={Boolean(errors.ruc_number)}
                        />
                        <InputError message={errors.ruc_number} className="mt-1" />
                    </div>
                </div>

                <div>
                    <Input
                        type="text"
                        label="Dirección principal *"
                        size="lg"
                        value={data.address}
                        onChange={(e) => setData('address', e.target.value)}
                        error={Boolean(errors.address)}
                        required
                    />
                    <InputError message={errors.address} className="mt-1" />
                </div>

                <div>
                    <label className="block text-xs font-semibold text-slate-600 mb-1">Logo de la distribuidora (Opcional)</label>
                    <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => setData('logo', e.target.files[0])}
                        className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                    />
                    <InputError message={errors.logo} className="mt-1" />
                </div>

                <Button
                    type="submit"
                    color="blue"
                    fullWidth
                    size="lg"
                    disabled={processing}
                    className="rounded-xl capitalize text-sm font-bold shadow-md shadow-blue-500/20 mt-2"
                >
                    {processing ? 'Creando distribuidora...' : 'Crear mi Distribuidora y Empezar'}
                </Button>
            </form>
        </AuthSplitLayout>
    );
}