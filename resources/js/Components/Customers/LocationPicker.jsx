import { useState } from 'react';
import { CheckCircleIcon, MapPinIcon } from '@heroicons/react/24/outline';
import InputError from '@/Components/InputError';
import { currentPosition, parseLocation } from './location';

export default function LocationPicker({ latitude, longitude, onChange, error }) {
    const [text, setText] = useState('');
    const [busy, setBusy] = useState(false);
    const [problem, setProblem] = useState('');
    const saved = latitude != null && longitude != null;

    const useGps = async () => {
        setBusy(true);
        setProblem('');
        try {
            onChange(...(await currentPosition()));
            setText('');
        } catch (e) {
            setProblem(e.message);
        }
        setBusy(false);
    };

    const paste = (value) => {
        setText(value);
        const found = parseLocation(value);
        if (found) onChange(...found);
        setProblem(!value || found ? '' : 'No se reconoce. Usa "-2.17, -79.92" o el enlace largo de Google Maps.');
    };

    return (
        <fieldset className="rounded-xl border border-gray-200 p-3">
            <legend className="px-1 text-xs font-bold text-gray-700">Ubicación en el mapa (opcional)</legend>

            <button
                type="button"
                onClick={useGps}
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-50 py-2.5 text-sm font-bold text-indigo-700 disabled:opacity-50"
            >
                <MapPinIcon className="h-5 w-5" />
                {busy ? 'Buscando...' : 'Usar mi ubicación actual'}
            </button>

            <input
                type="text"
                aria-label="Coordenadas o enlace de Google Maps"
                placeholder="o pega coordenadas / enlace de Maps"
                className="mt-2 w-full rounded-xl border border-gray-300 px-3 py-2 text-sm"
                value={text}
                onChange={(e) => paste(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
            />

            {saved && (
                <p className="mt-2 flex items-center justify-between gap-2 text-sm text-green-700">
                    <span className="flex items-center gap-1">
                        <CheckCircleIcon className="h-5 w-5" /> Ubicación lista
                    </span>
                    <span className="flex gap-3 text-xs font-bold">
                        <a
                            href={`https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-600 underline"
                        >
                            Ver
                        </a>
                        <button type="button" onClick={() => { onChange(null, null); setText(''); }} className="text-red-600">
                            Quitar
                        </button>
                    </span>
                </p>
            )}

            <InputError message={problem || error} className="mt-1" />
        </fieldset>
    );
}
