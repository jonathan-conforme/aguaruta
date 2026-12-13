import { useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import CustomerCard from './CustomerCard';
import VisitMap from './VisitMap';
import { STATUS } from './shared';

export default function Opportunities({ customers, routes, selectedRoute, activeTripId }) {
    const [filter, setFilter] = useState('visitar');
    const [search, setSearch] = useState('');
    const [view, setView] = useState('lista');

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

            <div className="mx-auto max-w-5xl space-y-3 px-3 py-3 pb-24 sm:px-0">
                <div className="grid grid-cols-2 gap-1 rounded-xl bg-gray-100 p-1">
                    {[['lista', 'Lista'], ['mapa', 'Mapa de visitas']].map(([key, label]) => (
                        <button
                            key={key}
                            type="button"
                            aria-pressed={view === key}
                            onClick={() => setView(key)}
                            className={`rounded-lg py-2 text-sm font-bold ${view === key ? 'bg-white text-indigo-700 shadow-sm' : 'text-gray-500'}`}
                        >
                            {label}
                        </button>
                    ))}
                </div>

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

                <p className="text-xs text-gray-500">Son estimaciones según compras anteriores; confirma con el cliente.</p>

                {!activeTripId && (
                    <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800">
                        Para vender desde aquí,{' '}
                        <Link href={route('repartidor.trips.index')} className="font-bold underline">inicia un viaje</Link>.
                    </p>
                )}

                {view === 'mapa' ? (
                    <VisitMap customers={customers} activeTripId={activeTripId} />
                ) : (
                    <>
                    <input
                        type="search"
                        aria-label="Buscar cliente"
                        placeholder="Buscar por nombre, cédula o dirección"
                        className="w-full rounded-xl border border-gray-300 px-3 py-2 text-base"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

                    <div className="flex flex-wrap gap-2">
                        {tabs.map(([key, label]) => (
                            <button
                                key={key}
                                type="button"
                                onClick={() => { setFilter(key); setSearch(''); }}
                                className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                                    filter === key && !term ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-gray-200 bg-white text-gray-600'
                                }`}
                            >
                                {label} ({customers.filter((c) => inFilter(c, key)).length})
                            </button>
                        ))}
                    </div>

                        {visible.length === 0 && (
                            <p className="rounded-2xl bg-white p-6 text-center text-sm text-gray-500">No hay clientes en esta lista.</p>
                        )}

                        <div className="grid gap-3 lg:grid-cols-2">
                            {visible.map((customer) => (
                                <CustomerCard key={customer.id} customer={customer} activeTripId={activeTripId} />
                            ))}
                        </div>
                    </>
                )}
            </div>
        </AuthenticatedLayout>
    );
}
