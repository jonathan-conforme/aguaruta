import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';

const STATUS = {
    reposicion: { label: 'Posible reposición', badge: 'bg-orange-100 text-orange-800' },
    proximo: { label: 'Próximo a comprar', badge: 'bg-blue-100 text-blue-800' },
    vencida: { label: 'Estimación vencida', badge: 'bg-red-100 text-red-800' },
    al_dia: { label: 'Al día', badge: 'bg-green-100 text-green-800' },
    insuficiente: { label: 'Sin historial', badge: 'bg-gray-100 text-gray-600' },
};

const formatDate = (date) =>
    new Date(`${date}T00:00:00`).toLocaleDateString('es-EC', { weekday: 'short', day: 'numeric', month: 'short' });

const daysText = (days) => `${days} ${Math.abs(days) === 1 ? 'día' : 'días'}`;

const when = (days) => {
    if (days === 0) return 'hoy';
    return days > 0 ? `en ${daysText(days)}` : `hace ${daysText(-days)}`;
};

const whatsapp = (phone) => {
    const digits = phone.replace(/\D/g, '');
    return `https://wa.me/${digits.startsWith('0') ? `593${digits.slice(1)}` : digits}`;
};

export default function Opportunities({ customers, routes, selectedRoute, activeTripId }) {
    const [filter, setFilter] = useState('visitar');
    const [search, setSearch] = useState('');

    const inFilter = (customer, key) => {
        if (key === 'visitar') return ['reposicion', 'proximo'].includes(customer.status);
        return key === 'todos' || customer.status === key;
    };
    const tabs = [
        ['visitar', 'Por visitar'],
        ['reposicion', STATUS.reposicion.label],
        ['proximo', STATUS.proximo.label],
        ['vencida', STATUS.vencida.label],
        ['al_dia', STATUS.al_dia.label],
        ['insuficiente', STATUS.insuficiente.label],
        ['todos', 'Todos'],
    ];

    const term = search.trim().toLowerCase();
    // Al buscar se ignoran las pestañas, para encontrar a cualquier cliente
    const visible = customers.filter((c) =>
        term
            ? [c.name, c.identification, c.address, c.phone].some((v) => v?.toLowerCase().includes(term))
            : inFilter(c, filter)
    );

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold text-gray-800">Clientes por visitar</h2>}>
            <Head title="Clientes por visitar" />

            <div className="mx-auto max-w-xl space-y-3 pb-24">
                <select
                    aria-label="Ruta"
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-base"
                    value={selectedRoute ?? 'todas'}
                    onChange={(e) =>
                        router.get(route('repartidor.opportunities.index'), { route: e.target.value }, { preserveState: true })
                    }
                >
                    <option value="todas">Todas las rutas</option>
                    {routes.map((r) => (
                        <option key={r.id} value={r.id}>{r.route_name}</option>
                    ))}
                </select>

                <input
                    type="search"
                    aria-label="Buscar cliente"
                    placeholder="Buscar por nombre, cédula o dirección"
                    className="w-full rounded-xl border border-gray-300 px-3 py-2 text-base"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

                <div className="flex gap-2 overflow-x-auto pb-1">
                    {tabs.map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => { setFilter(key); setSearch(''); }}
                            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-bold ${
                                filter === key && !term ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 bg-white text-gray-600'
                            }`}
                        >
                            {label} ({customers.filter((c) => inFilter(c, key)).length})
                        </button>
                    ))}
                </div>

                <p className="text-xs text-gray-500">Son estimaciones según compras anteriores; confirma con el cliente.</p>

                {!activeTripId && (
                    <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                        Para vender desde aquí,{' '}
                        <Link href={route('repartidor.trips.index')} className="font-bold underline">inicia un viaje</Link>.
                    </p>
                )}

                {visible.length === 0 && (
                    <p className="rounded-2xl bg-white p-6 text-center text-sm text-gray-500">No hay clientes en esta lista.</p>
                )}

                {visible.map((customer) => (
                    <CustomerCard key={customer.id} customer={customer} activeTripId={activeTripId} />
                ))}
            </div>
        </AuthenticatedLayout>
    );
}

function CustomerCard({ customer, activeTripId }) {
    const status = STATUS[customer.status];
    const enough = customer.next_purchase !== null;
    const action = 'flex-1 rounded-xl border border-gray-200 py-2.5 text-center text-sm font-bold text-gray-700';

    return (
        <article className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                    <h3 className="font-bold text-gray-900">{customer.name}</h3>
                    <p className="text-sm text-gray-600">{customer.address || 'Sin dirección'}</p>
                    {customer.route && <p className="text-xs text-gray-400">{customer.route}</p>}
                </div>
                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${status.badge}`}>{status.label}</span>
            </div>

            <dl className="mt-3 grid grid-cols-3 gap-2 rounded-xl bg-gray-50 p-3 text-center">
                <div>
                    <dt className="text-[11px] text-gray-500">Última compra</dt>
                    <dd className="text-sm font-bold text-gray-800">
                        {customer.last_purchase ? when(-customer.days_since_last) : '—'}
                    </dd>
                </div>
                <div>
                    <dt className="text-[11px] text-gray-500">Compra cada</dt>
                    <dd className="text-sm font-bold text-gray-800">
                        {enough ? `~${daysText(customer.average_interval)}` : '—'}
                    </dd>
                </div>
                <div>
                    <dt className="text-[11px] text-gray-500">Estimada</dt>
                    <dd className="text-sm font-bold text-gray-800">{enough ? formatDate(customer.next_purchase) : '—'}</dd>
                    {enough && <dd className="text-[11px] text-gray-500">{when(customer.days_until_next)}</dd>}
                </div>
            </dl>

            {!enough && <p className="mt-2 text-xs text-gray-500">Historial insuficiente para estimar la próxima compra.</p>}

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

            <div className="mt-3 flex gap-2">
                {customer.phone && (
                    <>
                        <a href={`tel:${customer.phone}`} className={action}>Llamar</a>
                        <a href={whatsapp(customer.phone)} target="_blank" rel="noopener noreferrer" className={action}>WhatsApp</a>
                    </>
                )}
                {customer.address && (
                    <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(customer.address)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={action}
                    >
                        Mapa
                    </a>
                )}
            </div>

            {activeTripId && (
                <Link
                    href={route('repartidor.sales.create', { trip: activeTripId, customer: customer.id })}
                    className="mt-2 block rounded-xl bg-indigo-600 py-3 text-center text-sm font-bold text-white"
                >
                    Registrar venta
                </Link>
            )}
        </article>
    );
}
