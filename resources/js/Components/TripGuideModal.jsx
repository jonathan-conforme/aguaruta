import { useState } from 'react';
import { router } from '@inertiajs/react';
import { Dialog, DialogHeader, DialogBody, DialogFooter, Button, Checkbox } from '@material-tailwind/react';
import { TruckIcon, CheckCircleIcon } from '@heroicons/react/24/solid';

export default function TripGuideModal({ showTripGuide, hasRoutes, hasCustomers, onStartGuide }) {
    const [open, setOpen] = useState(Boolean(showTripGuide));
    const [dontShowAgain, setDontShowAgain] = useState(false);

    const handleClose = () => {
        if (dontShowAgain) {
            router.post(route('user.hide-trip-guide'), {}, {
                preserveScroll: true,
                onSuccess: () => setOpen(false),
            });
            return;
        }
        setOpen(false);
    };

    const handleStart = () => {
        if (dontShowAgain) {
            router.post(route('user.hide-trip-guide'), {}, { preserveScroll: true });
        }
        setOpen(false);
        onStartGuide(); // Abre tu asistente de 3 pasos o redirige a crear viaje
    };

    if (!showTripGuide) return null;

    return (
        <Dialog open={open} handler={handleClose} size="sm" className="rounded-3xl p-2">
            <DialogHeader className="flex items-center gap-3 pb-2">
                <div className="w-11 h-11 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
                    <TruckIcon className="h-6 w-6" />
                </div>
                <div>
                    <h3 className="text-lg font-extrabold text-slate-900">
                        ¿Creamos un viaje ahora?
                    </h3>
                    <p className="text-xs font-normal text-slate-500">
                        Te guiamos paso a paso para despachar a tu repartidor.
                    </p>
                </div>
            </DialogHeader>

            <DialogBody className="space-y-3 text-sm text-slate-600 pt-2">
                <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                        <CheckCircleIcon className={`h-4 w-4 ${hasRoutes ? 'text-emerald-500' : 'text-slate-300'}`} />
                        <span className={hasRoutes ? 'font-semibold text-slate-800' : 'text-slate-500'}>
                            1. Tener una ruta de reparto
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircleIcon className={`h-4 w-4 ${hasCustomers ? 'text-emerald-500' : 'text-slate-300'}`} />
                        <span className={hasCustomers ? 'font-semibold text-slate-800' : 'text-slate-500'}>
                            2. Registrar o elegir clientes
                        </span>
                    </div>
                    <div className="flex items-center gap-2">
                        <CheckCircleIcon className="h-4 w-4 text-slate-300" />
                        <span className="text-slate-500">
                            3. Asignar repartidor, carga e iniciar viaje
                        </span>
                    </div>
                </div>

                <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pt-1">
                    <Checkbox
                        checked={dontShowAgain}
                        onChange={(e) => setDontShowAgain(e.target.checked)}
                    />
                    Ya sé cómo crear viajes, no mostrar más este aviso
                </label>
            </DialogBody>

            <DialogFooter className="flex justify-end gap-2 pt-1">
                <Button variant="text" color="gray" onClick={handleClose} className="capitalize rounded-xl">
                    Ahora no
                </Button>
                <Button color="blue" onClick={handleStart} className="capitalize rounded-xl font-bold">
                    Ayúdame a crearlo
                </Button>
            </DialogFooter>
        </Dialog>
    );
}