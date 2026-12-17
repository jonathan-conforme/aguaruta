import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';
import {
    Card,
    CardBody,
    CardHeader,
    Typography,
    Button,
    Chip,
    IconButton,
    Tooltip,
} from '@material-tailwind/react';
import {
    BuildingOffice2Icon,
    CheckCircleIcon,
    ClockIcon,
    ExclamationTriangleIcon,
    CurrencyDollarIcon,
    PlusIcon,
    ArrowRightIcon,
    ArrowPathIcon,
    ChatBubbleLeftRightIcon,
    UsersIcon,
    UserGroupIcon,
} from '@heroicons/react/24/outline';

export default function Dashboard({ 
    kpis = {
        total_companies: 0,
        active_companies: 0,
        trial_companies: 0,
        expired_companies: 0,
        mrr: 0,
        total_admins: 0,
        total_employees: 0,
    },
    expiring_companies = [],
    incomplete_onboarding = [],
}) {
    const [renewingId, setRenewingId] = useState(null);

    const handleQuickRenew = (companyId) => {
        setRenewingId(companyId);
        router.post(
            route('companies.renew', companyId),
            {},
            {
                preserveScroll: true,
                onFinish: () => setRenewingId(null),
            }
        );
    };

    const formatCurrency = (value) =>
        new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
        }).format(value || 0);

    return (
        <AuthenticatedLayout
            header={
                <h2 className="font-semibold text-xl text-gray-800 leading-tight">
                    Panel de Control General
                </h2>
            }
        >
            <Head title="Dashboard Global - AquaRutaTech" />

            <div className="mx-auto max-w-7xl space-y-6">
                {/* Encabezado y Accesos Directos */}
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                    <div>
                        <Typography variant="h5" color="blue-gray" className="font-bold">
                            Resumen Ejecutivo SaaS
                        </Typography>
                        <Typography variant="small" color="gray" className="font-normal">
                            Métricas en tiempo real, ingresos mensuales estimados y seguimiento comercial.
                        </Typography>
                    </div>
                    <div className="flex flex-wrap items-center gap-3">
                        <Link href={route('companies.index')}>
                            <Button
                                variant="outlined"
                                color="blue-gray"
                                size="sm"
                                className="flex items-center gap-2 rounded-xl"
                            >
                                <BuildingOffice2Icon className="h-4 w-4" />
                                Gestionar Empresas
                            </Button>
                        </Link>
                        <Link href={route('companies.create')}>
                            <Button
                                color="indigo"
                                size="sm"
                                className="flex items-center gap-2 rounded-xl"
                            >
                                <PlusIcon className="h-4 w-4" />
                                Nueva Empresa
                            </Button>
                        </Link>
                        
                    </div>
                </div>

                {/* KPIs Principales */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    <Card className="border border-slate-100 shadow-sm rounded-2xl">
                        
                        <CardBody className="p-4 flex items-center justify-between">
                            <div>
                                <Typography variant="small" color="gray" className="font-semibold text-xs uppercase tracking-wider">
                                    Totales
                                </Typography>
                                <Typography variant="h4" color="blue-gray" className="mt-1 font-black">
                                    {kpis.total_companies}
                                </Typography>
                            </div>
                            <div className="p-2.5 rounded-xl bg-blue-gray-50 text-blue-gray-700">
                                <BuildingOffice2Icon className="h-6 w-6" />
                            </div>
                        </CardBody>
                    </Card>
                    <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm">
                            <p className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                                Recaudado este Mes
                            </p>
                            <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                                ${Number(kpis?.collected_this_month ?? 0).toFixed(2)}
                            </p>
                        </div>


                    <Card className="border border-emerald-100 shadow-sm rounded-2xl">
                        <CardBody className="p-4 flex items-center justify-between">
                            <div>
                                <Typography variant="small" color="gray" className="font-semibold text-xs uppercase tracking-wider">
                                    Activas
                                </Typography>
                                <Typography variant="h4" className="mt-1 font-black text-emerald-600">
                                    {kpis.active_companies}
                                </Typography>
                            </div>
                            <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-600">
                                <CheckCircleIcon className="h-6 w-6" />
                            </div>
                        </CardBody>
                    </Card>

                    <Card className="border border-blue-100 shadow-sm rounded-2xl">
                        <CardBody className="p-4 flex items-center justify-between">
                            <div>
                                <Typography variant="small" color="gray" className="font-semibold text-xs uppercase tracking-wider">
                                    En Trial
                                </Typography>
                                <Typography variant="h4" color="blue" className="mt-1 font-black">
                                    {kpis.trial_companies}
                                </Typography>
                            </div>
                            <div className="p-2.5 rounded-xl bg-blue-50 text-blue-600">
                                <ClockIcon className="h-6 w-6" />
                            </div>
                        </CardBody>
                    </Card>

                    <Card className="border border-red-100 shadow-sm rounded-2xl">
                        <CardBody className="p-4 flex items-center justify-between">
                            <div>
                                <Typography variant="small" color="gray" className="font-semibold text-xs uppercase tracking-wider">
                                    Vencidas
                                </Typography>
                                <Typography variant="h4" color="red" className="mt-1 font-black">
                                    {kpis.expired_companies}
                                </Typography>
                            </div>
                            <div className="p-2.5 rounded-xl bg-red-50 text-red-600">
                                <ExclamationTriangleIcon className="h-6 w-6" />
                            </div>
                        </CardBody>
                    </Card>

                    <Card className="border border-indigo-100 bg-indigo-50/40 shadow-sm rounded-2xl sm:col-span-2 lg:col-span-1">
                        <CardBody className="p-4 flex items-center justify-between">
                            <div>
                                <Typography variant="small" color="indigo" className="font-bold text-xs uppercase tracking-wider">
                                    MRR Estimado
                                </Typography>
                                <Typography variant="h4" color="indigo" className="mt-1 font-black">
                                    {formatCurrency(kpis.mrr)}
                                </Typography>
                            </div>
                            <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700">
                                <CurrencyDollarIcon className="h-6 w-6" />
                            </div>
                        </CardBody>
                    </Card>
                </div>

                {/* Widgets Principales */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Widget 1: Vencimientos Próximos (7 días y vencidas) */}
                    <Card className="lg:col-span-2 border border-slate-100 shadow-sm rounded-2xl">
                        <CardHeader
                            floated={false}
                            shadow={false}
                            className="rounded-none p-5 pb-3 flex items-center justify-between border-b border-slate-100 m-0"
                        >
                            <div>
                                <Typography variant="h6" color="blue-gray" className="font-bold">
                                    Vencimientos Próximos (7 días y vencidas)
                                </Typography>
                                <Typography variant="small" color="gray" className="text-xs">
                                    Envía recordatorios por WhatsApp o renueva +30 días en 1 clic
                                </Typography>
                            </div>
                            <Link href={route('companies.index', { status: 'por_vencer' })}>
                                <Button variant="text" size="sm" color="indigo" className="flex items-center gap-1">
                                    Ver todas <ArrowRightIcon className="h-3.5 w-3.5" />
                                </Button>
                            </Link>
                        </CardHeader>
                        <CardBody className="p-0 overflow-x-auto">
                            {expiring_companies.length === 0 ? (
                                <div className="p-8 text-center">
                                    <Typography variant="small" color="gray">
                                         No hay empresas vencidas ni próximas a vencer en los siguientes 7 días.
                                    </Typography>
                                </div>
                            ) : (
                                <table className="w-full min-w-[540px] table-auto text-left">
                                    <thead>
                                        <tr className="bg-slate-50/80">
                                            <th className="p-3.5 text-xs font-bold text-slate-500 uppercase">Empresa</th>
                                            <th className="p-3.5 text-xs font-bold text-slate-500 uppercase">Plan</th>
                                            <th className="p-3.5 text-xs font-bold text-slate-500 uppercase">Vencimiento</th>
                                            <th className="p-3.5 text-xs font-bold text-slate-500 uppercase text-right">Acciones</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {expiring_companies.map((company) => (
                                            <tr key={company.id} className="hover:bg-slate-50/50 transition-colors">
                                                <td className="p-3.5">
                                                    <Typography variant="small" color="blue-gray" className="font-bold">
                                                        {company.name}
                                                    </Typography>
                                                    <Typography variant="small" color="gray" className="text-xs">
                                                        RUC: {company.ruc_number || 'N/A'}
                                                    </Typography>
                                                </td>
                                                <td className="p-3.5">
                                                    <Chip
                                                        size="sm"
                                                        variant="ghost"
                                                        value={company.plan_label}
                                                        color="blue-gray"
                                                        className="w-fit"
                                                    />
                                                </td>
                                                <td className="p-3.5">
                                                    <div className="flex flex-col gap-1">
                                                        <Typography variant="small" color="blue-gray" className="font-semibold">
                                                            {company.subscription_ends_at}
                                                        </Typography>
                                                        <Chip
                                                            size="sm"
                                                            variant="ghost"
                                                            color={company.is_expired ? 'red' : 'amber'}
                                                            value={
                                                                company.is_expired
                                                                    ? 'Vencida'
                                                                    : `En ${company.days_remaining} día(s)`
                                                            }
                                                            className="w-fit text-[10px] py-0.5 px-2"
                                                        />
                                                    </div>
                                                </td>
                                                <td className="p-3.5 text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        {company.whatsapp_url && (
                                                            <Tooltip content="Recordar pago por WhatsApp">
                                                                <a
                                                                    href={company.whatsapp_url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <IconButton variant="outlined" color="green" size="sm" className="rounded-lg">
                                                                        <ChatBubbleLeftRightIcon className="h-4 w-4" />
                                                                    </IconButton>
                                                                </a>
                                                            </Tooltip>
                                                        )}
                                                        <Button
                                                            size="sm"
                                                            color="indigo"
                                                            className="flex items-center gap-1.5 py-2 px-3 rounded-lg"
                                                            disabled={renewingId === company.id}
                                                            onClick={() => handleQuickRenew(company.id)}
                                                        >
                                                            <ArrowPathIcon
                                                                className={`h-3.5 w-3.5 ${renewingId === company.id ? 'animate-spin' : ''
                                                                    }`}
                                                            />
                                                            +30 días
                                                        </Button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            )}
                        </CardBody>
                    </Card>

                    {/* Widget 2: Autorregistros con Onboarding Incompleto */}
                    <Card className="border border-slate-100 shadow-sm rounded-2xl">
                        <CardHeader
                            floated={false}
                            shadow={false}
                            className="rounded-none p-5 pb-3 border-b border-slate-100 m-0"
                        >
                            <Typography variant="h6" color="blue-gray" className="font-bold">
                                Onboarding Incompleto
                            </Typography>
                            <Typography variant="small" color="gray" className="text-xs">
                                Seguimiento comercial a autorregistros
                            </Typography>
                        </CardHeader>
                        <CardBody className="p-4 space-y-3">
                            {incomplete_onboarding.length === 0 ? (
                                <div className="py-6 text-center">
                                    <Typography variant="small" color="gray">
                                        Todas las empresas completaron su configuración.
                                    </Typography>
                                </div>
                            ) : (
                                incomplete_onboarding.map((company) => (
                                    <div
                                        key={company.id}
                                        className="flex items-center justify-between p-3 rounded-xl border border-slate-100 bg-slate-50/50"
                                    >
                                        <div className="min-w-0 pr-2">
                                            <Typography variant="small" color="blue-gray" className="font-bold truncate">
                                                {company.name}
                                            </Typography>
                                            <Typography variant="small" color="gray" className="text-xs">
                                                {company.plan_label} • {company.created_at}
                                            </Typography>
                                        </div>
                                        {company.whatsapp_url ? (
                                            <Tooltip content="Contactar por WhatsApp">
                                                <a
                                                    href={company.whatsapp_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                >
                                                    <IconButton size="sm" color="green" className="rounded-lg">
                                                        <ChatBubbleLeftRightIcon className="h-4 w-4" />
                                                    </IconButton>
                                                </a>
                                            </Tooltip>
                                        ) : (
                                            <Chip size="sm" value="Sin WA" variant="ghost" color="gray" />
                                        )}
                                    </div>
                                ))
                            )}
                        </CardBody>
                    </Card>
                </div>

                {/* Pie informativo compacto con usuarios totales */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                                <UsersIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="block text-xs font-bold text-slate-400 uppercase">Administradores</span>
                                <span className="text-lg font-black text-slate-800">{kpis.total_admins}</span>
                            </div>
                        </div>
                        <span className="text-xs text-emerald-600 font-medium">Dueños de purificadoras</span>
                    </div>

                    <div className="bg-white rounded-2xl border border-slate-100 p-4 shadow-sm flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-purple-50 text-purple-600 rounded-xl">
                                <UserGroupIcon className="h-5 w-5" />
                            </div>
                            <div>
                                <span className="block text-xs font-bold text-slate-400 uppercase">Empleados Operativos</span>
                                <span className="text-lg font-black text-slate-800">{kpis.total_employees}</span>
                            </div>
                        </div>
                        <span className="text-xs text-slate-400 font-medium">Usuarios en ruta</span>
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}
