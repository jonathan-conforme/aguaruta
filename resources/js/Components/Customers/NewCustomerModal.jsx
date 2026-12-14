import { useState } from 'react';
import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputError from '@/Components/InputError';
import Toast from '@/Components/Toast';
import LocationPicker from '@/Components/Customers/LocationPicker';

const field = 'w-full rounded-xl border border-gray-300 px-3 py-2 text-base focus:border-indigo-500 focus:ring-indigo-500';

export default function NewCustomerModal({ show, onClose, tripId, categories, products = [], onCreated }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '',
        identification: '',
        phone: '',
        address: '',
        latitude: null,
        longitude: null,
        customer_category_id: '',
    });

    const [toast, setToast] = useState('');

    // Mismo criterio que la venta: precio de la categoría y, si no tiene, el precio base
    const pricesFor = (categoryId) =>
        products.map((product) => {
            const special = product.customer_categories?.find((c) => c.id === categoryId);
            return { id: product.id, name: product.name, price: Number(special?.pivot.price ?? product.price).toFixed(2) };
        });
    const selectedPrices = data.customer_category_id ? pricesFor(Number(data.customer_category_id)) : [];

    const close = () => {
        reset();
        clearErrors();
        onClose();
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('repartidor.trips.customers.store', tripId), {
            preserveScroll: true,
            preserveState: true, // conserva los productos ya marcados en la venta
            onSuccess: (page) => {
                const customer = page.props.customers.find((c) => c.id === page.props.flash.new_customer_id);
                if (customer) {
                    onCreated(customer);
                    setToast(`Cliente ${customer.name} guardado`);
                }
                close();
            },
        });
    };

    const input = (name, label, props = {}) => (
        <div>
            <label htmlFor={`new-${name}`} className="mb-1 block text-xs font-bold text-gray-700">{label}</label>
            <input
                id={`new-${name}`}
                className={field}
                value={data[name]}
                onChange={(e) => setData(name, e.target.value)}
                {...props}
            />
            <InputError message={errors[name]} className="mt-1" />
        </div>
    );

    return (
        <>
            <Toast message={toast} onClose={() => setToast('')} />
            <Modal show={show} onClose={close} maxWidth="md">
                <form onSubmit={submit} className="space-y-3 p-5">
                    <h2 className="text-lg font-bold text-gray-900">Nuevo cliente</h2>
                    <InputError message={errors.plan} />

                    {input('name', 'Nombre', { required: true, autoComplete: 'off' })}
                    {input('identification', 'Cédula o RUC (opcional)', { inputMode: 'numeric', maxLength: 13 })}
                    {input('phone', 'Teléfono', { type: 'tel', maxLength: 20 })}
                    {input('address', 'Referencia o dirección', { maxLength: 255 })}
                    <LocationPicker
                        latitude={data.latitude}
                        longitude={data.longitude}
                        onChange={(latitude, longitude) => setData((prev) => ({ ...prev, latitude, longitude }))}
                        error={errors.latitude || errors.longitude}
                    />

                    <div>
                        <label htmlFor="new-category" className="mb-1 block text-xs font-bold text-gray-700">Categoría de precio</label>
                        <select
                            id="new-category"
                            required
                            className={field}
                            value={data.customer_category_id}
                            onChange={(e) => setData('customer_category_id', e.target.value)}
                        >
                            <option value="">Elige una categoría</option>
                            {categories.map((category) => (
                                <option key={category.id} value={category.id}>
                                    {category.name} — {pricesFor(category.id).map((p) => `${p.name} $${p.price}`).join(' · ')}
                                </option>
                            ))}
                        </select>
                        {selectedPrices.length > 0 && (
                            <ul className="mt-2 space-y-1 rounded-xl bg-indigo-50 px-3 py-2 text-sm">
                                {selectedPrices.map((p) => (
                                    <li key={p.id} className="flex justify-between gap-3">
                                        <span className="text-gray-600">{p.name}</span>
                                        <span className="font-bold text-indigo-700">${p.price}</span>
                                    </li>
                                ))}
                            </ul>
                        )}
                        <InputError message={errors.customer_category_id} className="mt-1" />
                    </div>

                    <div className="flex gap-3 pt-2">
                        <button type="button" onClick={close} className="flex-1 rounded-xl border border-gray-200 py-3 text-sm font-bold text-gray-600">
                            Cancelar
                        </button>
                        <button type="submit" disabled={processing} className="flex-1 rounded-xl bg-indigo-600 py-3 text-sm font-bold text-white disabled:opacity-50">
                            {processing ? 'Guardando...' : 'Guardar cliente'}
                        </button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
