import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircleIcon, XMarkIcon } from '@heroicons/react/24/solid';

/** Aviso breve que no bloquea la pantalla y se cierra solo. */
export default function Toast({ message, onClose, duration = 3500 }) {
    useEffect(() => {
        if (!message) return;
        const timer = setTimeout(onClose, duration);
        return () => clearTimeout(timer);
    }, [message]);

    return createPortal(
        <div role="status" className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex justify-center sm:left-auto sm:justify-end">
            {message && (
                <div className="pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-green-200 bg-white p-4 shadow-xl">
                    <CheckCircleIcon className="h-6 w-6 shrink-0 text-green-500" />
                    <p className="flex-1 text-sm font-bold text-gray-800">{message}</p>
                    <button type="button" onClick={onClose} aria-label="Cerrar aviso" className="text-gray-400 hover:text-gray-600">
                        <XMarkIcon className="h-5 w-5" />
                    </button>
                </div>
            )}
        </div>,
        document.body
    );
}
