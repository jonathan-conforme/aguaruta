import { useForm } from '@inertiajs/react';
import Modal from '@/Components/Modal';
import InputError from '@/Components/InputError';

const field = 'w-full rounded-xl border border-gray-300 px-3 py-2 text-base focus:border-indigo-500 focus:ring-indigo-500';

export default function NewCustomerModal({ show, onClose, tripId, categories, onCreated }) {
    const { data, setData, post, processing, errors, reset, clearErrors } = useForm({
        name: '',
        identification: '',
        phone: '',
        address: '',
        customer_category_id: '',
    });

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
                if (customer) onCreated(customer);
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
        <Modal show={show} onClose={close} maxWidth="md">
            <form onSubmit={submit} className="space-y-3 p-5">
                <h2 className="text-lg font-bold text-gray-900">Nuevo cliente</h2>
                <InputError message={errors.plan} />

                {input('name', 'Nombre', { required: true, autoComplete: 'off' })}
                {input('identification', 'Cédula o RUC (opcional)', { inputMode: 'numeric', maxLength: 13 })}
                {input('phone', 'Teléfono', { type: 'tel', maxLength: 20 })}
                {input('address', 'Dirección', { maxLength: 255 })}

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
                            <option key={category.id} value={category.id}>{category.name}</option>
                        ))}
                    </select>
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
    );
}
