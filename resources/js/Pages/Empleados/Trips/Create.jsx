import { Head, Link, useForm } from '@inertiajs/react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import InputError from '@/Components/InputError';

const field = 'w-full rounded-xl border border-gray-300 px-3 py-2 text-base focus:border-indigo-500 focus:ring-indigo-500';

export default function CreateTrip({ routes, products }) {
    const { data, setData, post, processing, errors, transform } = useForm({
        delivery_route_id: '',
        vehicle_plate: '',
        quantities: {},
    });

    const items = Object.entries(data.quantities)
        .filter(([, quantity]) => Number(quantity) > 0)
        .map(([id, quantity]) => ({ product_id: Number(id), quantity: Number(quantity) }));

    const submit = (e) => {
        e.preventDefault();
        transform(({ quantities, ...rest }) => ({ ...rest, products: items }));
        post(route('repartidor.trips.store'));
    };

    const stockError = Object.entries(errors).find(([key]) => key.startsWith('products'))?.[1];

    return (
        <AuthenticatedLayout header={<h2 className="text-xl font-bold text-gray-800">Crear mi viaje</h2>}>
            <Head title="Crear viaje" />

            <form onSubmit={submit} className="mx-auto max-w-md space-y-4 p-4 pb-32">
                <Link href={route('repartidor.trips.index')} className="text-sm text-gray-500">← Volver a mi ruta</Link>

                <div className="space-y-3 rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div>
                        <label htmlFor="route" className="mb-1 block text-xs font-bold text-gray-700">Ruta</label>
                        <select
                            id="route"
                            required
                            className={field}
                            value={data.delivery_route_id}
                            onChange={(e) => setData('delivery_route_id', e.target.value)}
                        >
                            <option value="">Elige una ruta</option>
                            {routes.map((r) => (
                                <option key={r.id} value={r.id}>{r.route_name}</option>
                            ))}
                        </select>
                        <InputError message={errors.delivery_route_id} className="mt-1" />
                    </div>
                    <div>
                        <label htmlFor="plate" className="mb-1 block text-xs font-bold text-gray-700">Placa (opcional)</label>
                        <input
                            id="plate"
                            className={field}
                            maxLength={10}
                            value={data.vehicle_plate}
                            onChange={(e) => setData('vehicle_plate', e.target.value.toUpperCase())}
                        />
                        <InputError message={errors.vehicle_plate} className="mt-1" />
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <h3 className="mb-3 text-sm font-bold text-gray-800">Carga del camión</h3>
                    {products.length === 0 && <p className="text-sm text-gray-500">No hay productos activos.</p>}
                    <div className="space-y-3">
                        {products.map((product) => {
                            const units = product.units_per_package || 1;
                            const max = Math.floor(product.current_stock / units);

                            return (
                                <div key={product.id} className="flex items-center justify-between gap-3">
                                    <label htmlFor={`p-${product.id}`} className="min-w-0">
                                        <span className="block truncate text-sm font-bold text-gray-800">{product.name}</span>
                                        <span className="block text-xs text-gray-500">
                                            {units > 1 ? `Paca x${units}` : 'Unidad'} · {max} en bodega
                                        </span>
                                    </label>
                                    <input
                                        id={`p-${product.id}`}
                                        type="number"
                                        inputMode="numeric"
                                        min="0"
                                        max={max}
                                        placeholder="0"
                                        disabled={max === 0}
                                        className="w-24 rounded-xl border border-gray-300 py-2 text-center text-base font-bold disabled:bg-gray-100"
                                        value={data.quantities[product.id] ?? ''}
                                        onChange={(e) => setData('quantities', { ...data.quantities, [product.id]: e.target.value })}
                                    />
                                </div>
                            );
                        })}
                    </div>
                    <InputError message={stockError} className="mt-3" />
                </div>

                <button
                    type="submit"
                    disabled={processing || items.length === 0}
                    className="w-full rounded-xl bg-indigo-600 py-3.5 text-sm font-bold text-white disabled:opacity-50"
                >
                    {processing ? 'Creando...' : 'Crear viaje'}
                </button>
            </form>
        </AuthenticatedLayout>
    );
}
