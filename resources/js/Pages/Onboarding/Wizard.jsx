import { useState } from 'react';
import OnboardingLayout from '@/Layouts/OnboardingLayout';
import InputError from '@/Components/InputError';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { Button, Card, Input, Checkbox } from "@material-tailwind/react";
import { CheckCircleIcon, SparklesIcon, CubeIcon, UserGroupIcon, BuildingStorefrontIcon } from '@heroicons/react/24/solid';

export default function Wizard({ company, planConfig, products = [], employees = [], employeeCategories = [], customerCategories = [] }) {
    const { auth } = usePage().props;
    const [step, setStep] = useState(company?.onboarding_step || 1);

    // Form Etapa 2: Datos de Distribuidora
    const companyForm = useForm({
        ruc_number: company?.ruc_number || '',
        address: company?.address || '',
        city: company?.city || '',
        phone: company?.phone || '',
        whatsapp_number: company?.whatsapp_number || '',
        logo: null,
    });

    // Form Etapa 3: Configuración Comercial
    const commercialForm = useForm({
        sri_accounting_obliged: Boolean(company?.sri_accounting_obliged),
        sri_rimpe_type: company?.sri_rimpe_type || '',
        default_categories: customerCategories.length > 0 ? [] : ['Hogar', 'Tienda / Comercio', 'Mayorista'],
    });

    // Form Etapa 4: Productos
    const productForm = useForm({
        name: '',
        price: '',
        current_stock: 0,
        empty_stock: 0,
        requires_return: true,
        units_per_package: 1,
    });

    // Form Etapa 5: Empleados
    const employeeForm = useForm({
        identification: '',
        first_name: '',
        last_name: '',
        email: '',
        phone: '',
        employee_category_id: employeeCategories[0]?.id || '',
        create_user_account: true,
    });

    const goToStep = (target) => {
        setStep(target);
    };

    const advanceStep = (current, next) => {
        router.post(route('onboarding.step.save', current), {}, {
            preserveScroll: true,
            onSuccess: () => setStep(next),
        });
    };

    const submitCompany = (e) => {
        e.preventDefault();
        companyForm.post(route('onboarding.step.save', 2), {
            forceFormData: true,
            onSuccess: () => setStep(3),
        });
    };

    const submitCommercial = (e) => {
        e.preventDefault();
        commercialForm.post(route('onboarding.step.save', 3), {
            onSuccess: () => setStep(4),
        });
    };

    const submitProduct = (e) => {
        e.preventDefault();
        productForm.post(route('onboarding.products.store'), {
            preserveScroll: true,
            onSuccess: () => productForm.reset('name', 'price', 'current_stock', 'empty_stock'),
        });
    };

    const submitEmployee = (e) => {
        e.preventDefault();
        employeeForm.post(route('onboarding.employees.store'), {
            preserveScroll: true,
            onSuccess: () => employeeForm.reset('identification', 'first_name', 'last_name', 'email', 'phone'),
        });
    };

    const finishOnboarding = () => {
        router.post(route('onboarding.step.save', 6));
    };

    return (
        <OnboardingLayout currentStep={step} onSelectStep={goToStep} company={company}>
            <Head title="Configuración Inicial" />

            {/* ETAPA 1: BIENVENIDA */}
            {step === 1 && (
                <Card className="p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm text-center space-y-6">
                    <div className="w-16 h-16 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
                        <SparklesIcon className="h-9 w-9" />
                    </div>
                    <div className="space-y-2 max-w-xl mx-auto">
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                            ¡Bienvenido a AquaRutaTech, {auth.user.name}!
                        </h1>
                        <p className="text-sm text-slate-600 leading-relaxed">
                            Tu distribuidora <strong>{company.name}</strong> ya está activa con el plan{' '}
                            <span className="font-bold text-blue-600">{planConfig?.name || 'Básico Esencial'}</span>{' '}
                            ($0.00 durante tus primeros <strong>15 días de prueba gratuita</strong>).
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left max-w-2xl mx-auto pt-2">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <BuildingStorefrontIcon className="h-6 w-6 text-blue-600 mb-2" />
                            <p className="text-xs font-bold text-slate-800">1. Datos del Negocio</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">RUC, ubicación, contacto y logotipo.</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <CubeIcon className="h-6 w-6 text-indigo-600 mb-2" />
                            <p className="text-xs font-bold text-slate-800">2. Botellones y Productos</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">Precios, inventario y envases retornables.</p>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                            <UserGroupIcon className="h-6 w-6 text-emerald-600 mb-2" />
                            <p className="text-xs font-bold text-slate-800">3. Equipo de Reparto</p>
                            <p className="text-[11px] text-slate-500 mt-0.5">Registra tus primeros repartidores.</p>
                        </div>
                    </div>

                    <div className="pt-4">
                        <Button color="blue" size="lg" className="rounded-xl px-8 capitalize font-bold" onClick={() => advanceStep(1, 2)}>
                            Comenzar Configuración
                        </Button>
                    </div>
                </Card>
            )}

            {/* ETAPA 2: INFORMACIÓN DE LA DISTRIBUIDORA */}
            {step === 2 && (
                <Card className="p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-900">Información de la Distribuidora</h2>
                        <p className="text-xs text-slate-500">Verifica o completa los datos fiscales y de contacto de {company.name}.</p>
                    </div>

                    <form onSubmit={submitCompany} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Input
                                    label="RUC de la Distribuidora (Opcional)"
                                    maxLength={13}
                                    value={companyForm.data.ruc_number}
                                    onChange={(e) => companyForm.setData('ruc_number', e.target.value)}
                                    error={Boolean(companyForm.errors.ruc_number)}
                                />
                                <InputError message={companyForm.errors.ruc_number} className="mt-1" />
                            </div>
                            <div>
                                <Input
                                    label="Ciudad *"
                                    value={companyForm.data.city}
                                    onChange={(e) => companyForm.setData('city', e.target.value)}
                                    error={Boolean(companyForm.errors.city)}
                                    required
                                />
                                <InputError message={companyForm.errors.city} className="mt-1" />
                            </div>
                        </div>

                        <div>
                            <Input
                                label="Dirección de la planta o bodega *"
                                value={companyForm.data.address}
                                onChange={(e) => companyForm.setData('address', e.target.value)}
                                error={Boolean(companyForm.errors.address)}
                                required
                            />
                            <InputError message={companyForm.errors.address} className="mt-1" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div>
                                <Input
                                    label="Teléfono *"
                                    value={companyForm.data.phone}
                                    onChange={(e) => companyForm.setData('phone', e.target.value)}
                                    error={Boolean(companyForm.errors.phone)}
                                    required
                                />
                                <InputError message={companyForm.errors.phone} className="mt-1" />
                            </div>
                            <div>
                                <Input
                                    label="WhatsApp para pedidos"
                                    value={companyForm.data.whatsapp_number}
                                    onChange={(e) => companyForm.setData('whatsapp_number', e.target.value)}
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-xs font-semibold text-slate-600 mb-1">Actualizar Logo (Opcional)</label>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => companyForm.setData('logo', e.target.files[0])}
                                className="block w-full text-xs text-slate-500 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-blue-50 file:text-blue-700"
                            />
                        </div>

                        <div className="flex justify-between pt-4">
                            <Button type="button" variant="text" color="gray" onClick={() => setStep(1)} className="capitalize">
                                Regresar
                            </Button>
                            <Button type="submit" color="blue" disabled={companyForm.processing} className="rounded-xl capitalize font-bold">
                                {companyForm.processing ? 'Guardando...' : 'Guardar y Continuar'}
                            </Button>
                        </div>
                    </form>
                </Card>
            )}

            {/* ETAPA 3: CONFIGURACIÓN COMERCIAL */}
            {step === 3 && (
                <Card className="p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <div>
                        <h2 className="text-xl font-extrabold text-slate-900">Configuración Comercial</h2>
                        <p className="text-xs text-slate-500">Define tus segmentos de clientes y parámetros comerciales iniciales.</p>
                    </div>

                    <form onSubmit={submitCommercial} className="space-y-5">
                        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-3">
                            <p className="text-xs font-bold text-slate-800">Categorías iniciales de clientes</p>
                            <p className="text-[11px] text-slate-500">Te permiten asignar precios diferenciados por tipo de cliente en tus productos.</p>
                            <div className="flex flex-wrap gap-2">
                                {['Hogar', 'Tienda / Comercio', 'Mayorista', 'Empresa / Oficina'].map((cat) => {
                                    const checked = commercialForm.data.default_categories.includes(cat);
                                    return (
                                        <button
                                            key={cat}
                                            type="button"
                                            onClick={() => {
                                                const current = commercialForm.data.default_categories;
                                                commercialForm.setData(
                                                    'default_categories',
                                                    checked ? current.filter((c) => c !== cat) : [...current, cat]
                                                );
                                            }}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                                                checked ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200'
                                            }`}
                                        >
                                            {checked ? '✓ ' : '+ '} {cat}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
                            <div>
                                <Input
                                    label="Régimen Tributario (Opcional)"
                                    placeholder="Ej: RÉGIMEN RIMPE"
                                    value={commercialForm.data.sri_rimpe_type}
                                    onChange={(e) => commercialForm.setData('sri_rimpe_type', e.target.value)}
                                />
                            </div>
                            <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
                                <Checkbox
                                    checked={commercialForm.data.sri_accounting_obliged}
                                    onChange={(e) => commercialForm.setData('sri_accounting_obliged', e.target.checked)}
                                />
                                Obligado a llevar contabilidad
                            </label>
                        </div>

                        <div className="flex justify-between pt-4">
                            <Button type="button" variant="text" color="gray" onClick={() => setStep(2)} className="capitalize">
                                Regresar
                            </Button>
                            <div className="flex gap-2">
                                <Button type="button" variant="outlined" color="gray" onClick={() => advanceStep(3, 4)} className="rounded-xl capitalize">
                                    Omitir paso
                                </Button>
                                <Button type="submit" color="blue" disabled={commercialForm.processing} className="rounded-xl capitalize font-bold">
                                    Guardar y Continuar
                                </Button>
                            </div>
                        </div>
                    </form>
                </Card>
            )}

            {/* ETAPA 4: PRODUCTOS */}
            {step === 4 && (
                <Card className="p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">Catálogo de Productos</h2>
                            <p className="text-xs text-slate-500">Agrega tus presentaciones de agua (Botellones, Pacas, Galones).</p>
                        </div>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-blue-50 text-blue-700">
                            {products.length} / {planConfig?.limits?.products ?? 10} productos
                        </span>
                    </div>

                    <form onSubmit={submitProduct} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            <div className="sm:col-span-2">
                                <Input
                                    label="Nombre del producto (Ej: Botellón 20L)"
                                    value={productForm.data.name}
                                    onChange={(e) => productForm.setData('name', e.target.value)}
                                    error={Boolean(productForm.errors.name)}
                                    required
                                />
                                <InputError message={productForm.errors.name} className="mt-1" />
                            </div>
                            <div>
                                <Input
                                    type="number"
                                    step="0.01"
                                    label="Precio público ($)"
                                    value={productForm.data.price}
                                    onChange={(e) => productForm.setData('price', e.target.value)}
                                    error={Boolean(productForm.errors.price)}
                                    required
                                />
                                <InputError message={productForm.errors.price} className="mt-1" />
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                            <Input
                                type="number"
                                label="Stock lleno inicial"
                                value={productForm.data.current_stock}
                                onChange={(e) => productForm.setData('current_stock', e.target.value)}
                            />
                            <Input
                                type="number"
                                label="Envases vacíos iniciales"
                                value={productForm.data.empty_stock}
                                onChange={(e) => productForm.setData('empty_stock', e.target.value)}
                            />
                            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                <Checkbox
                                    checked={productForm.data.requires_return}
                                    onChange={(e) => productForm.setData('requires_return', e.target.checked)}
                                />
                                Producto retornable
                            </label>
                        </div>

                        <Button type="submit" size="sm" color="indigo" disabled={productForm.processing} className="rounded-xl capitalize font-bold">
                            + Agregar Producto
                        </Button>
                    </form>

                    {products.length > 0 && (
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                            {products.map((prod) => (
                                <div key={prod.id} className="p-3.5 bg-white flex justify-between items-center text-xs">
                                    <div>
                                        <span className="font-bold text-slate-800">{prod.name}</span>
                                        {prod.requires_return && (
                                            <span className="ml-2 px-2 py-0.5 text-[10px] font-bold bg-cyan-50 text-cyan-700 rounded-md">Retornable</span>
                                        )}
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-slate-500">Stock: <strong>{prod.current_stock ?? 0}</strong></span>
                                        <span className="font-extrabold text-slate-900">${Number(prod.price).toFixed(2)}</span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-between pt-4">
                        <Button type="button" variant="text" color="gray" onClick={() => setStep(3)} className="capitalize">
                            Regresar
                        </Button>
                        <Button type="button" color="blue" onClick={() => advanceStep(4, 5)} className="rounded-xl capitalize font-bold">
                            {products.length > 0 ? 'Continuar al Equipo' : 'Omitir por ahora'}
                        </Button>
                    </div>
                </Card>
            )}

            {/* ETAPA 5: EQUIPO DE TRABAJO */}
            {step === 5 && (
                <Card className="p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-6">
                    <div className="flex justify-between items-start">
                        <div>
                            <h2 className="text-xl font-extrabold text-slate-900">Equipo de Trabajo</h2>
                            <p className="text-xs text-slate-500">Registra tus repartidores o personal operativo (Plan Básico: hasta {planConfig?.limits?.employees ?? 3} empleados y {planConfig?.limits?.app_users ?? 1} acceso app).</p>
                        </div>
                        <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700">
                            {employees.length} / {planConfig?.limits?.employees ?? 3} empleados
                        </span>
                    </div>

                    {employeeCategories.length > 0 ? (
                        <form onSubmit={submitEmployee} className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div>
                                    <Input
                                        label="Cédula (10 dígitos) *"
                                        maxLength={10}
                                        value={employeeForm.data.identification}
                                        onChange={(e) => employeeForm.setData('identification', e.target.value.replace(/\D/g, ''))}
                                        error={Boolean(employeeForm.errors.identification)}
                                        required
                                    />
                                    <InputError message={employeeForm.errors.identification} className="mt-1" />
                                </div>
                                <div>
                                    <Input
                                        label="Nombres *"
                                        value={employeeForm.data.first_name}
                                        onChange={(e) => employeeForm.setData('first_name', e.target.value)}
                                        required
                                    />
                                </div>
                                <div>
                                    <Input
                                        label="Apellidos *"
                                        value={employeeForm.data.last_name}
                                        onChange={(e) => employeeForm.setData('last_name', e.target.value)}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                                <select
                                    value={employeeForm.data.employee_category_id}
                                    onChange={(e) => employeeForm.setData('employee_category_id', e.target.value)}
                                    className="rounded-lg border-slate-300 text-xs py-2.5"
                                    required
                                >
                                    {employeeCategories.map((cat) => (
                                        <option key={cat.id} value={cat.id}>{cat.name}</option>
                                    ))}
                                </select>
                                <Input
                                    label="Teléfono"
                                    value={employeeForm.data.phone}
                                    onChange={(e) => employeeForm.setData('phone', e.target.value)}
                                />
                                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                                    <Checkbox
                                        checked={employeeForm.data.create_user_account}
                                        onChange={(e) => employeeForm.setData('create_user_account', e.target.checked)}
                                    />
                                    Crear acceso App Repartidor
                                </label>
                            </div>

                            {/* Span informativo dinámico cuando está marcado "Crear acceso App Repartidor" */}
                            {employeeForm.data.create_user_account && (
                                <span className="flex items-start gap-2 rounded-xl bg-blue-50 border border-blue-200 px-3 py-2 text-xs text-blue-800 leading-relaxed">
                                    <svg className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M11.25 11.25l.041-.02a.75.75 0 011.063.852l-.708 2.836a.75.75 0 001.063.853l.041-.021M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9-3.75h.008v.008H12V8.25z" />
                                    </svg>
                                    <span>
                                        El repartidor accederá en la pestaña <strong>Repartidor / Empleado</strong> ingresando el RUC{' '}
                                        <strong className="font-mono text-blue-900">
                                            {companyForm.data.ruc_number || company?.ruc_number || 'de tu empresa'}
                                        </strong>{' '}
                                        y su número de cédula{' '}
                                        <strong className="font-mono text-blue-900">
                                            {employeeForm.data.identification || '0000000000'}
                                        </strong>{' '}
                                        como <strong>usuario y contraseña temporal</strong> (deberá cambiarla al ingresar por primera vez).
                                    </span>
                                </span>
                            )}

                            <Button type="submit" size="sm" color="indigo" disabled={employeeForm.processing} className="rounded-xl capitalize font-bold">
                                + Registrar Empleado
                            </Button>
                        </form>
                    ) : (
                        <div className="p-4 rounded-xl bg-amber-50 text-amber-800 text-xs">
                            Aún no hay categorías de empleado configuradas por el administrador del sistema. Puedes omitir este paso y agregar empleados más adelante.
                        </div>
                    )}

                    {employees.length > 0 && (
                        <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                            {employees.map((emp) => (
                                <div key={emp.id} className="p-3.5 bg-white flex justify-between items-center text-xs">
                                    <div>
                                        <span className="font-bold text-slate-800">{emp.first_name} {emp.last_name}</span>
                                        <span className="ml-2 text-slate-400">CI: {emp.identification}</span>
                                    </div>
                                    <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 font-bold text-[10px]">
                                        {emp.category?.name || 'Empleado'}
                                    </span>
                                </div>
                            ))}
                        </div>
                    )}

                    <div className="flex justify-between pt-4">
                        <Button type="button" variant="text" color="gray" onClick={() => setStep(4)} className="capitalize">
                            Regresar
                        </Button>
                        <Button type="button" color="blue" onClick={() => advanceStep(5, 6)} className="rounded-xl capitalize font-bold">
                            {employees.length > 0 ? 'Continuar al Resumen' : 'Omitir por ahora'}
                        </Button>
                    </div>
                </Card>
            )}

            {/* ETAPA 6: FINALIZACIÓN */}
            {step === 6 && (
                <Card className="p-8 sm:p-10 rounded-3xl border border-slate-200/80 shadow-sm text-center space-y-6">
                    <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                        <CheckCircleIcon className="h-10 w-10" />
                    </div>
                    <div className="space-y-2 max-w-lg mx-auto">
                        <h2 className="text-2xl font-extrabold text-slate-900">¡Todo listo para operar!</h2>
                        <p className="text-xs sm:text-sm text-slate-600">
                            Tu distribuidora <strong>{company.name}</strong> está configurada y lista para registrar clientes, rutas y ventas.
                        </p>
                    </div>

                    <div className="max-w-md mx-auto bg-slate-50 rounded-2xl p-4 border border-slate-200/70 text-left space-y-2 text-xs">
                        <div className="flex justify-between"><span className="text-slate-500">Plan activo:</span><strong>{planConfig?.name} (15 días gratis)</strong></div>
                        <div className="flex justify-between"><span className="text-slate-500">Ciudad:</span><strong>{company.city || 'No especificada'}</strong></div>
                        <div className="flex justify-between"><span className="text-slate-500">Productos registrados:</span><strong>{products.length}</strong></div>
                        <div className="flex justify-between"><span className="text-slate-500">Empleados registrados:</span><strong>{employees.length}</strong></div>
                    </div>

                    <div className="flex justify-center gap-3 pt-2">
                        <Button type="button" variant="outlined" color="gray" onClick={() => setStep(5)} className="rounded-xl capitalize">
                            Revisar pasos
                        </Button>
                        <Button type="button" color="blue" size="lg" onClick={finishOnboarding} className="rounded-xl px-8 capitalize font-bold shadow-lg shadow-blue-500/20">
                            Ir a mi Panel de Control
                        </Button>
                    </div>
                </Card>
            )}
        </OnboardingLayout>
    );
}