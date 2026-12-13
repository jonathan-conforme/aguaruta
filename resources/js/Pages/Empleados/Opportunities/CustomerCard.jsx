import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ChatBubbleOvalLeftEllipsisIcon, MapPinIcon, PhoneIcon, ShoppingCartIcon } from '@heroicons/react/24/outline';
import { currentPosition } from '@/Components/Customers/location';
import { STATUS, daysText, formatDate, when } from './shared';

const whatsapp = (phone) => {
    const digits = phone.replace(/\D/g, '');
    return `https://wa.me/${digits.startsWith('0') ? `593${digits.slice(1)}` : digits}`;
};

function Action({ href, icon: Icon, label, color, external }) {
    const base = 'flex flex-col items-center gap-1 rounded-xl py-2.5 text-xs font-bold transition active:scale-95';
    if (!href) {
        return (
            <span aria-disabled="true" className={`${base} bg-gray-50 text-gray-300`}>
                <Icon className="h-5 w-5" />
                {label}
            </span>
        );
    }
    return (
        <a href={href} {...(external && { target: '_blank', rel: 'noopener noreferrer' })} className={`${base} ${color}`}>
            <Icon className="h-5 w-5" />
            {label}
        </a>
    );
}

// Mapa incrustado de OpenStreetMap: no necesita librerías ni clave
const mapUrl = ({ latitude, longitude }) =>
    `https://www.openstreetmap.org/export/embed.html?bbox=${longitude - 0.003},${latitude - 0.002},${longitude + 0.003},${latitude + 0.002}&layer=mapnik&marker=${latitude},${longitude}`;

export default function CustomerCard({ customer, activeTripId }) {
    const [showMap, setShowMap] = useState(false);
    const [locating, setLocating] = useState(false);
    const [problem, setProblem] = useState('');
    const status = STATUS[customer.status];
    const enough = customer.next_purchase !== null;
    const located = customer.latitude != null;

    // Con GPS guardado navega al punto exacto; si no, busca el texto de la dirección
    let directions = null;
    if (located) directions = `https://www.google.com/maps/dir/?api=1&destination=${customer.latitude},${customer.longitude}`;
    else if (customer.address) directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(customer.address)}`;

    const saveLocation = async () => {
        if (located && !window.confirm('¿Reemplazar la ubicación guardada por tu posición actual?')) return;
        setLocating(true);
        setProblem('');
        try {
            const [latitude, longitude] = await currentPosition();
            router.patch(
                route('repartidor.customers.location', customer.id),
                { latitude, longitude },
                { preserveScroll: true, preserveState: true, onFinish: () => setLocating(false) }
            );
        } catch (e) {
            setProblem(e.message);
            setLocating(false);
        }
    };

    return (
        <article className="flex flex-col rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start gap-3">
                <span
                    aria-hidden="true"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold text-white"
                    style={{ backgroundColor: status.color }}
                >
                    {customer.name.charAt(0).toUpperCase()}
                </span>
                <div className="min-w-0 flex-1">
                    <h3 className="truncate font-bold text-gray-900">{customer.name}</h3>
                    <p className="text-sm text-gray-600">{customer.address || 'Sin dirección'}</p>
                    {customer.route && <p className="text-xs text-gray-400">{customer.route}</p>}
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${status.badge}`}>{status.label}</span>
            </div>

            {enough ? (
                <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-gray-50 p-3 text-center">
                    <div>
                        <dt className="text-[11px] text-gray-500">Última compra</dt>
                        <dd className="text-sm font-bold text-gray-800">{when(-customer.days_since_last)}</dd>
                    </div>
                    <div>
                        <dt className="text-[11px] text-gray-500">Compra cada</dt>
                        <dd className="text-sm font-bold text-gray-800">~{daysText(customer.average_interval)}</dd>
                    </div>
                    <div>
                        <dt className="text-[11px] text-gray-500">Estimada</dt>
                        <dd className="text-sm font-bold text-gray-800">{formatDate(customer.next_purchase)}</dd>
                        <dd className="text-[11px] text-gray-500">{when(customer.days_until_next)}</dd>
                    </div>
                </dl>
            ) : (
                <p className="mt-3 rounded-xl bg-gray-50 p-3 text-xs text-gray-500">
                    Historial insuficiente para estimar la próxima compra.
                    {customer.last_purchase && ` Última compra: ${when(-customer.days_since_last)}.`}
                </p>
            )}

            {customer.history.length > 0 && (
                <details className="mt-2 text-sm">
                    <summary className="cursor-pointer py-1 font-bold text-indigo-600">Últimas compras</summary>
                    <ul className="mt-1 space-y-1">
                        {customer.history.map((purchase) => (
                            <li key={purchase.date} className="flex justify-between gap-3 text-gray-600">
                                <span className="shrink-0">{formatDate(purchase.date)}</span>
                                <span className="text-right">
                                    {purchase.items.map((i) => `${i.quantity} × ${i.product}`).join(', ')}
                                </span>
                            </li>
                        ))}
                    </ul>
                </details>
            )}

            {located && (
                <div className="mt-2">
                    <button type="button" aria-expanded={showMap} onClick={() => setShowMap(!showMap)} className="py-1 text-sm font-bold text-indigo-600">
                        {showMap ? 'Ocultar mapa' : 'Ver en el mapa'}
                    </button>
                    {showMap && (
                        <iframe
                            title={`Ubicación de ${customer.name}`}
                            src={mapUrl(customer)}
                            className="mt-1 h-56 w-full rounded-xl border border-gray-200"
                        />
                    )}
                </div>
            )}

            <div className="mt-auto pt-3">
                <div className="grid grid-cols-3 gap-2">
                    <Action href={customer.phone && `tel:${customer.phone}`} icon={PhoneIcon} label="Llamar" color="bg-indigo-50 text-indigo-700 hover:bg-indigo-100" />
                    <Action href={customer.phone && whatsapp(customer.phone)} icon={ChatBubbleOvalLeftEllipsisIcon} label="WhatsApp" color="bg-green-50 text-green-700 hover:bg-green-100" external />
                    <Action href={directions} icon={MapPinIcon} label="Cómo llegar" color="bg-blue-50 text-blue-700 hover:bg-blue-100" external />
                </div>

                {activeTripId && (
                    <Link
                        href={route('repartidor.sales.create', { trip: activeTripId, customer: customer.id })}
                        className="mt-2 flex items-center justify-center gap-2 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white hover:bg-indigo-700"
                    >
                        <ShoppingCartIcon className="h-5 w-5" /> Registrar venta
                    </Link>
                )}

                <button type="button" onClick={saveLocation} disabled={locating} className="mt-2 w-full py-1 text-xs font-bold text-gray-500 hover:text-indigo-600">
                    {locating ? 'Buscando ubicación...' : located ? 'Actualizar ubicación con mi GPS' : 'Estoy aquí: guardar ubicación'}
                </button>
                {problem && <p role="alert" className="text-center text-xs text-red-600">{problem}</p>}
            </div>
        </article>
    );
}
