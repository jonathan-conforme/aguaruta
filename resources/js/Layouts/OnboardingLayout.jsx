import ApplicationLogo from '@/Components/ApplicationLogo';
import { Link, usePage } from '@inertiajs/react';
import { CheckIcon, SparklesIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/solid';

const STEPS = [
    { id: 1, title: 'Bienvenida' },
    { id: 2, title: 'Distribuidora' },
    { id: 3, title: 'Comercial' },
    { id: 4, title: 'Productos' },
    { id: 5, title: 'Equipo' },
    { id: 6, title: 'Finalizar' },
];

export default function OnboardingLayout({ currentStep, onSelectStep, company, children }) {
    const { flash } = usePage().props;

    return (
        <div className="min-h-screen bg-slate-50 flex flex-col">
            {/* Header superior limpio y alineado */}
            <header className="bg-white border-b border-slate-200 px-4 sm:px-8 h-16 flex items-center justify-between gap-4 sticky top-0 z-30">
                <div className="flex items-center gap-3 min-w-0">
                    {/* Contenedor controlado para que el logo no se desborde ni pise el texto */}
                    <div className="shrink-0 flex items-center justify-center">
                        <ApplicationLogo className="[&>div>div>div]:w-10 [&>div>div>div]:h-10 [&>div>div>div]:p-1" />
                    </div>

                    <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-extrabold text-slate-900 text-lg sm:text-xl tracking-tight shrink-0">
                            Aqua<span className="text-blue-600">RutaTech</span>
                        </span>
                        {company?.name && (
                            <span className="hidden sm:inline-flex items-center text-xs font-semibold px-3 py-1 rounded-full bg-blue-50 text-blue-700 border border-blue-100 truncate max-w-[220px]">
                                Configuración Inicial · {company.name}
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3 sm:gap-4 shrink-0">
                    {company?.is_trial && (
                        <div className="hidden md:flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full">
                            <SparklesIcon className="h-4 w-4 text-emerald-500" />
                            15 días gratis · Plan Básico Esencial
                        </div>
                    )}
                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
                    >
                        <ArrowRightOnRectangleIcon className="h-4 w-4" />
                        <span>Salir</span>
                    </Link>
                </div>
            </header>

            {/* Stepper de 6 Etapas */}
            <div className="bg-white border-b border-slate-200/80 px-4 py-3.5 overflow-x-auto">
                <div className="max-w-4xl mx-auto flex items-center justify-between min-w-[600px]">
                    {STEPS.map((step, idx) => {
                        const isCompleted = currentStep > step.id;
                        const isCurrent = currentStep === step.id;
                        return (
                            <div key={step.id} className="flex items-center flex-1 last:flex-none">
                                <button
                                    type="button"
                                    onClick={() => onSelectStep(step.id)}
                                    className="flex items-center gap-2 group focus:outline-none cursor-pointer"
                                >
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-extrabold transition-all ${
                                        isCompleted
                                            ? 'bg-emerald-500 text-white'
                                            : isCurrent
                                            ? 'bg-blue-600 text-white ring-4 ring-blue-100'
                                            : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                                    }`}>
                                        {isCompleted ? <CheckIcon className="h-4 w-4 stroke-[3]" /> : step.id}
                                    </div>
                                    <span className={`text-xs font-bold ${isCurrent ? 'text-blue-700' : isCompleted ? 'text-slate-700' : 'text-slate-400'}`}>
                                        {step.title}
                                    </span>
                                </button>
                                {idx < STEPS.length - 1 && (
                                    <div className={`flex-1 h-0.5 mx-3 ${isCompleted ? 'bg-emerald-400' : 'bg-slate-200'}`} />
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Mensajes Flash */}
            <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8">
                {flash?.success && (
                    <div className="mb-5 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
                        <CheckIcon className="h-4 w-4 text-emerald-600 shrink-0" />
                        <span>{flash.success}</span>
                    </div>
                )}
                {flash?.error && (
                    <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs font-semibold">
                        {flash.error}
                    </div>
                )}

                {children}
            </main>
        </div>
    );
}