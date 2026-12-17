import React, { useState } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, router } from '@inertiajs/react';
import axios from 'axios';
import {
    Card,
    Typography,
    Button,
    Chip,
    IconButton,
    Tooltip,
    Input,
    Select,
    Option,
    Dialog,
    DialogHeader,
    DialogBody,
    DialogFooter,
} from "@material-tailwind/react";
import Create from './Create';
import Edit from './Edit';
import DeleteConfirmModal from '@/Components/DeleteConfirmModal';
import {
    PencilIcon,
    PlusIcon,
    ArrowRightIcon,
    ArrowLeftIcon,
    ClockIcon,
    ExclamationTriangleIcon,
    TrashIcon,
    ArrowPathIcon,
    EnvelopeIcon,
    EyeIcon,
    ArrowRightOnRectangleIcon,
    MagnifyingGlassIcon,
} from "@heroicons/react/24/solid";

const PLAN_LABELS = {
    basico: 'Básico',
    basico_pro: 'Básico Pro',
    premium: 'Premium',
    empresarial: 'Empresarial',
    vip: 'VIP',
};

export default function Index({
    auth,
    companies,
    availablePlans = [],
    filters = { search: '', status: 'todas', plan: 'todos' },
}) {
    const [search, setSearch] = useState(filters.search || '');
    const [statusFilter, setStatusFilter] = useState(filters.status || 'todas');
    const [planFilter, setPlanFilter] = useState(filters.plan || 'todos');

    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [isEditOpen, setIsEditOpen] = useState(false);
    const [selectedCompany, setSelectedCompany] = useState(null);
    const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
    const [companyToDelete, setCompanyToDelete] = useState(null);
    const [processing, setProcessing] = useState(false);
    const [renewingId, setRenewingId] = useState(null);

    // Modal de Auditoría
    const [isAuditOpen, setIsAuditOpen] = useState(false);
    const [auditLoading, setAuditLoading] = useState(false);
    const [auditData, setAuditData] = useState(null);

    const applyFilters = (overrides = {}) => {
        router.get(
            route('companies.index'),
            {
                search: overrides.search ?? search,
                status: overrides.status ?? statusFilter,
                plan: overrides.plan ?? planFilter,
            },
            { preserveState: true, preserveScroll: true }
        );
    };

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        applyFilters({ search });
    };

    const toggle = (id) => {
        router.patch(route('companies.toggle', id), {}, { preserveScroll: true });
    };

    const handleRenew = (id) => {
        setRenewingId(id);
        router.post(
            route('companies.renew', id),
            {},
            {
                preserveScroll: true,
                onFinish: () => setRenewingId(null),
            }
        );
    };

    const handleResendActivation = (company) => {
        router.post(route('companies.resend-activation', company.id), {}, { preserveScroll: true });
    };

    const handleImpersonate = (company) => {
        router.post(route('companies.impersonate', company.id));
    };

    const handleAuditClick = async (company) => {
        setIsAuditOpen(true);
        setAuditLoading(true);
        setAuditData(null);
        try {
            const { data } = await axios.get(route('companies.audit', company.id));
            setAuditData(data);
        } catch {
            setAuditData({ error: true });
        } finally {
            setAuditLoading(false);
        }
    };

    const handleEditClick = (company) => {
        setSelectedCompany(company);
        setIsEditOpen(true);
    };

    const handleDeleteClick = (company) => {
        setCompanyToDelete(company);
        setIsDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (!companyToDelete) return;
        setProcessing(true);
        router.delete(route('companies.destroy', companyToDelete.id), {
            preserveScroll: true,
            onSuccess: () => {
                setIsDeleteModalOpen(false);
                setCompanyToDelete(null);
            },
            onFinish: () => setProcessing(false),
        });
    };

    const handlePageChange = (url) => {
        if (url) {
            router.get(url, {}, { preserveScroll: true });
        }
    };

    const renderExpirationUX = (dateString) => {
        if (!dateString) {
            return <span className="text-gray-400 text-xs font-semibold italic">Ilimitado</span>;
        }
        const expDate = new Date(dateString);
        const today = new Date();
        const diffDays = Math.ceil((expDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
        const formattedDate = expDate.toLocaleDateString('es-EC');

        if (diffDays < 0) {
            return (
                <div className="flex items-center gap-1 text-red-600 font-bold text-xs">
                    <ExclamationTriangleIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{formattedDate}</span>
                </div>
            );
        }
        if (diffDays <= 7) {
            return (
                <div className="flex items-center gap-1 text-orange-600 font-bold text-xs">
                    <ClockIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>{formattedDate}</span>
                </div>
            );
        }
        return <span className="text-gray-800 font-bold text-xs">{formattedDate}</span>;
    };

    const getPlanColor = (plan) => {
        switch (plan) {
            case "basico": return "pink";
            case "basico_pro": return "blue";
            case "premium": return "cyan";
            case "vip": return "purple";
            case "empresarial": return "indigo";
            default: return "gray";
        }
    };

    const TABLE_HEAD = ["ID", "Empresa", "RUC / Contacto", "Plan", "Expiración", "Estado", "Acciones"];

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-semibold text-xl text-gray-800 leading-tight">Gestión de Empresas</h2>}
        >
            <Head title="Empresas" />

            <div className="py-4 sm:py-6">
                <div className="max-w-7xl mx-auto space-y-6">
                    {/* ENCABEZADO */}
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                        <div>
                            <Typography variant="h4" color="blue-gray" className="font-bold">
                                Empresas Registradas
                            </Typography>
                            <Typography variant="small" color="gray" className="font-normal mt-1">
                                Administra purificadoras, renovaciones, auditoría legal y soporte técnico.
                            </Typography>
                        </div>

                        <Button
                            onClick={() => setIsCreateOpen(true)}
                            color="indigo"
                            size="md"
                            className="flex items-center gap-2 w-full sm:w-auto justify-center"
                        >
                            <PlusIcon className="h-5 w-5 stroke-2" />
                            Nueva Empresa
                        </Button>
                    </div>

                    {/* BARRA DE BÚSQUEDA Y FILTROS */}
                    <Card className="p-4 border border-blue-gray-50 shadow-sm">
                        <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                            <div className="md:col-span-2">
                                <Input
                                    label="Buscar por nombre, RUC o correo"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    icon={<MagnifyingGlassIcon className="h-5 w-5 text-gray-400" />}
                                    color="indigo"
                                />
                            </div>
                            <div>
                                <Select
                                    label="Estado"
                                    value={statusFilter}
                                    onChange={(val) => {
                                        setStatusFilter(val);
                                        applyFilters({ status: val });
                                    }}
                                >
                                    <Option value="todas">Todas</Option>
                                    <Option value="activas">Activas</Option>
                                    <Option value="por_vencer">Por vencer (7 días)</Option>
                                    <Option value="vencidas">Vencidas</Option>
                                    <Option value="inactivas">Inactivas</Option>
                                </Select>
                            </div>
                            <div>
                                <Select
                                    label="Plan"
                                    value={planFilter}
                                    onChange={(val) => {
                                        setPlanFilter(val);
                                        applyFilters({ plan: val });
                                    }}
                                >
                                    <Option value="todos">Todos los planes</Option>
                                    {Object.entries(PLAN_LABELS).map(([key, label]) => (
                                        <Option key={key} value={key}>{label}</Option>
                                    ))}
                                </Select>
                            </div>
                        </form>
                    </Card>

                    {/* MODALES */}
                    <Create open={isCreateOpen} onClose={() => setIsCreateOpen(false)} />
                    <Edit
                        open={isEditOpen}
                        onClose={() => setIsEditOpen(false)}
                        company={selectedCompany}
                        availablePlans={availablePlans}
                    />

                    {/* TABLA */}
                    <Card className="h-full w-full shadow-md border border-blue-gray-50 bg-white overflow-hidden p-3 sm:p-4">
                        <div className="overflow-x-auto">
                            <table className="w-full min-w-max table-auto text-left">
                                <thead>
                                    <tr>
                                        {TABLE_HEAD.map((head) => (
                                            <th key={head} className="border-b border-blue-gray-100 bg-blue-gray-50/50 p-3.5">
                                                <Typography variant="small" color="blue-gray" className="font-bold opacity-70">
                                                    {head}
                                                </Typography>
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {companies.data.map((company, index) => {
                                        const isLast = index === companies.data.length - 1;
                                        const classes = isLast ? "p-3.5" : "p-3.5 border-b border-blue-gray-50";

                                        return (
                                            <tr key={company.id} className="hover:bg-blue-gray-50/50 transition-colors">
                                                <td className={classes}>
                                                    <Typography variant="small" color="blue-gray">#{company.id}</Typography>
                                                </td>
                                                <td className={classes}>
                                                    <Typography variant="small" color="blue-gray" className="font-bold">
                                                        {company.name}
                                                    </Typography>
                                                    <Typography variant="small" color="gray" className="text-xs">
                                                        {company.email || 'Sin correo'}
                                                    </Typography>
                                                </td>
                                                <td className={classes}>
                                                    <Typography variant="small" color="blue-gray" className="font-medium">
                                                        {company.ruc_number || '-'}
                                                    </Typography>
                                                    <Typography variant="small" color="gray" className="text-xs">
                                                        {company.phone || '-'}
                                                    </Typography>
                                                </td>
                                                <td className={classes}>
                                                    <Chip
                                                        size="sm"
                                                        variant="gradient"
                                                        value={PLAN_LABELS[company.plan] || company.plan}
                                                        color={getPlanColor(company.plan)}
                                                        className="w-fit font-semibold"
                                                    />
                                                </td>
                                                <td className={classes}>
                                                    {renderExpirationUX(company.subscription_ends_at)}
                                                </td>
                                                <td className={classes}>
                                                    <div className="flex flex-col items-start gap-1">
                                                        <Chip
                                                            size="sm"
                                                            variant="gradient"
                                                            value={company.is_active ? "Activo" : "Inactivo"}
                                                            color={company.is_active ? "green" : "red"}
                                                        />
                                                        <button
                                                            onClick={() => toggle(company.id)}
                                                            className="text-xs text-blue-600 hover:underline font-medium"
                                                        >
                                                            {company.is_active ? 'Desactivar' : 'Activar'}
                                                        </button>
                                                    </div>
                                                </td>
                                                <td className={classes}>
                                                    <div className="flex items-center gap-1">
                                                        <Tooltip content="Renovar +30 días">
                                                            <IconButton
                                                                variant="text"
                                                                color="green"
                                                                size="sm"
                                                                disabled={renewingId === company.id}
                                                                onClick={() => handleRenew(company.id)}
                                                            >
                                                                <ArrowPathIcon className={`h-4 w-4 ${renewingId === company.id ? 'animate-spin' : ''}`} />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip content="Reenviar enlace de activación">
                                                            <IconButton
                                                                variant="text"
                                                                color="blue"
                                                                size="sm"
                                                                onClick={() => handleResendActivation(company)}
                                                            >
                                                                <EnvelopeIcon className="h-4 w-4" />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip content="Detalle y Auditoría">
                                                            <IconButton
                                                                variant="text"
                                                                color="blue-gray"
                                                                size="sm"
                                                                onClick={() => handleAuditClick(company)}
                                                            >
                                                                <EyeIcon className="h-4 w-4" />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip content="Entrar como Empresa (Soporte)">
                                                            <IconButton
                                                                variant="text"
                                                                color="amber"
                                                                size="sm"
                                                                onClick={() => handleImpersonate(company)}
                                                            >
                                                                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip content="Editar Empresa y Plan">
                                                            <IconButton
                                                                variant="text"
                                                                color="indigo"
                                                                size="sm"
                                                                onClick={() => handleEditClick(company)}
                                                            >
                                                                <PencilIcon className="h-4 w-4" />
                                                            </IconButton>
                                                        </Tooltip>

                                                        <Tooltip content="Eliminar Empresa">
                                                            <IconButton
                                                                variant="text"
                                                                color="red"
                                                                size="sm"
                                                                onClick={() => handleDeleteClick(company)}
                                                            >
                                                                <TrashIcon className="h-4 w-4" />
                                                            </IconButton>
                                                        </Tooltip>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {companies.data.length === 0 && (
                            <div className="p-8 text-center text-gray-500">
                                No se encontraron empresas con los filtros seleccionados.
                            </div>
                        )}

                        <DeleteConfirmModal
                            isOpen={isDeleteModalOpen}
                            onClose={() => setIsDeleteModalOpen(false)}
                            onConfirm={confirmDelete}
                            itemName={`la empresa ${companyToDelete?.name}`}
                            processing={processing}
                        />

                        {/* PAGINACIÓN */}
                        <div className="flex flex-col sm:flex-row items-center justify-between border-t border-blue-gray-50 p-4 gap-4 mt-2">
                            <Typography variant="small" color="gray">
                                Página <strong>{companies.current_page}</strong> de <strong>{companies.last_page}</strong>
                            </Typography>
                            <div className="flex gap-2">
                                <Button
                                    variant="outlined"
                                    color="blue-gray"
                                    size="sm"
                                    className="flex items-center gap-1"
                                    onClick={() => handlePageChange(companies.prev_page_url)}
                                    disabled={!companies.prev_page_url}
                                >
                                    <ArrowLeftIcon className="h-3 w-3" /> Anterior
                                </Button>
                                <Button
                                    variant="outlined"
                                    color="blue-gray"
                                    size="sm"
                                    className="flex items-center gap-1"
                                    onClick={() => handlePageChange(companies.next_page_url)}
                                    disabled={!companies.next_page_url}
                                >
                                    Siguiente <ArrowRightIcon className="h-3 w-3" />
                                </Button>
                            </div>
                        </div>
                    </Card>
                </div>
            </div>

            {/* MODAL DE DETALLE Y AUDITORÍA */}
            <Dialog open={isAuditOpen} handler={() => setIsAuditOpen(false)} size="md">
                <DialogHeader>Detalle y Auditoría de Empresa</DialogHeader>
                <DialogBody divider className="space-y-4">
                    {auditLoading && <Typography variant="small" color="gray">Cargando información...</Typography>}
                    {!auditLoading && auditData?.error && (
                        <Typography variant="small" color="red">No se pudo cargar la auditoría.</Typography>
                    )}
                    {!auditLoading && auditData && !auditData.error && (
                        <>
                            <div>
                                <Typography variant="h6" color="blue-gray">{auditData.company.name}</Typography>
                                <Typography variant="small" color="gray">
                                    Plan {auditData.company.plan_label} • Vence: {auditData.company.subscription_ends_at}
                                </Typography>
                            </div>

                            <div className="grid grid-cols-3 gap-3">
                                <div className="p-3 bg-gray-50 rounded-xl border text-center">
                                    <span className="text-xs text-gray-500 block">Empleados</span>
                                    <span className="text-lg font-bold text-gray-800">
                                        {auditData.usage.employees.current} / {auditData.usage.employees.limit}
                                    </span>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl border text-center">
                                    <span className="text-xs text-gray-500 block">Clientes</span>
                                    <span className="text-lg font-bold text-gray-800">
                                        {auditData.usage.customers.current} / {auditData.usage.customers.limit}
                                    </span>
                                </div>
                                <div className="p-3 bg-gray-50 rounded-xl border text-center">
                                    <span className="text-xs text-gray-500 block">Rutas</span>
                                    <span className="text-lg font-bold text-gray-800">
                                        {auditData.usage.routes.current} / {auditData.usage.routes.limit}
                                    </span>
                                </div>
                            </div>

                            {auditData.admin && (
                                <div className="p-4 bg-indigo-50/40 rounded-xl border border-indigo-100 space-y-1 text-sm">
                                    <Typography variant="small" color="indigo" className="font-bold uppercase">
                                        Auditoría Legal y Acceso
                                    </Typography>
                                    <p><strong>Admin:</strong> {auditData.admin.name} ({auditData.admin.email})</p>
                                    <p><strong>Método de registro:</strong> {auditData.admin.auth_method}</p>
                                    <p><strong>Cuenta activada:</strong> {auditData.admin.activated ? 'Sí' : 'Pendiente'}</p>
                                    <p><strong>Fecha aceptación legal:</strong> {auditData.admin.legal_accepted_at}</p>
                                    <p><strong>IP de aceptación:</strong> {auditData.admin.legal_accepted_ip}</p>
                                </div>
                            )}
                        </>
                    )}
                </DialogBody>
                <DialogFooter>
                    <Button variant="text" color="blue-gray" onClick={() => setIsAuditOpen(false)}>
                        Cerrar
                    </Button>
                </DialogFooter>
            </Dialog>
        </AuthenticatedLayout>
    );
}
