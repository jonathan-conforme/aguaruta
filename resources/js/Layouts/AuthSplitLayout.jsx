import ApplicationLogo from '@/Components/ApplicationLogo';
import { TruckIcon, CheckCircleIcon, SparklesIcon } from '@heroicons/react/24/solid';

export default function AuthSplitLayout({ children, rightTitle = "Gestiona tu distribuidora de agua en tiempo real", rightSubtitle = "Controla rutas, botellones retornables, liquidación de repartidores y clientes desde un solo panel." }) {
    return (
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-10">
            <div className="w-full max-w-5xl bg-white rounded-3xl shadow-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 border border-slate-200">
                {/* Columna Izquierda: Formulario */}
                <div className="lg:col-span-6 p-6 sm:p-10 lg:p-12 flex flex-col justify-center">
                    {/* Marca: el logo vive en una caja de tamaño fijo para que nunca se desborde ni pise el texto */}
                    <div className="flex items-center gap-3 mb-8">
                        <div
                            className="h-14 shrink-0 flex items-center
                                       [&>div]:!h-full [&>div]:!w-auto [&>div]:!m-0 [&>div]:!p-0 [&>div]:!border-0 [&>div]:!shadow-none [&>div]:!ring-0 [&>div]:!rounded-none
                                       [&_img]:!h-full [&_img]:!w-auto [&_img]:!max-w-none [&_img]:!object-contain [&_img]:!m-0 [&_img]:!p-0 [&_img]:!border-0 [&_img]:!shadow-none [&_img]:!ring-0 [&_img]:!rounded-none
                                       [&_svg]:!h-full [&_svg]:!w-auto"
                        >
                            <ApplicationLogo className="h-full w-auto object-contain text-center" />
                        </div>
                        <span className="text-xl font-extrabold text-slate-900 tracking-tight leading-none whitespace-nowrap">
                            Aqua<span className="text-blue-600">RutaTech</span>
                        </span>
                    </div>
                    {children}
                </div>

                {/* Columna Derecha: Panel Azul SaaS */}
                <div className="hidden lg:flex lg:col-span-6 bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 p-12 flex-col justify-between text-white relative overflow-hidden">
                    <div className="absolute -top-24 -right-24 w-96 h-96 bg-blue-500/30 rounded-full blur-2xl" />
                    <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-indigo-500/30 rounded-full blur-2xl" />

                    <div className="relative z-10 flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/20 px-3.5 py-1.5 rounded-full w-fit text-xs font-semibold text-white">
                        <SparklesIcon className="h-4 w-4 text-amber-300" />
                        15 días gratis · Plan Básico Esencial
                    </div>

                    {/* Tarjeta ilustrativa tipo SaaS (texto con color explícito: no hereda el blanco del panel) */}
                    <div className="relative z-10 my-auto py-10">
                        <div className="bg-white text-slate-800 rounded-2xl p-5 shadow-2xl ring-1 ring-white/40 max-w-sm mx-auto">
                            <div className="flex items-center gap-1.5 mb-4">
                                <span className="w-2.5 h-2.5 rounded-full bg-red-400" />
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                            </div>
                            <div className="space-y-3">
                                <div className="flex items-center justify-between gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="p-2 bg-blue-600 text-white rounded-lg shrink-0">
                                            <TruckIcon className="h-5 w-5" />
                                        </div>
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-slate-900 truncate">Ruta Norte #01</p>
                                            <p className="text-xs text-slate-600 truncate">48 botellones entregados</p>
                                        </div>
                                    </div>
                                    <span className="text-sm font-extrabold text-emerald-600 shrink-0">$120.00</span>
                                </div>
                                <div className="flex items-center justify-between gap-3 p-3 bg-slate-50 rounded-xl border border-slate-200">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <CheckCircleIcon className="h-6 w-6 text-emerald-500 shrink-0" />
                                        <div className="min-w-0">
                                            <p className="text-sm font-bold text-slate-900 truncate">Cierre de Caja Cuadrado</p>
                                            <p className="text-xs text-slate-600 truncate">Retornables verificados</p>
                                        </div>
                                    </div>
                                    <span className="text-[11px] font-bold px-2 py-0.5 bg-emerald-100 text-emerald-700 rounded-md shrink-0">OK</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="relative z-10 text-center space-y-2">
                        <h3 className="text-xl font-bold tracking-tight text-white">{rightTitle}</h3>
                        <p className="text-sm text-blue-100 max-w-md mx-auto leading-relaxed">{rightSubtitle}</p>
                    </div>
                </div>
            </div>
        </div>
    );
}