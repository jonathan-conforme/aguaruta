import { useCallback, useEffect, useRef } from 'react';
import { router } from '@inertiajs/react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';

const TOUR_STEPS = {
    admin: [
        {
            element: '[data-tour="sidebar-menu"]',
            popover: {
                title: '1. Menú de Administración',
                description:
                    'Desde aquí gestionas todo tu negocio. Vamos a recorrer los módulos principales.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="menu-employees.index"]',
            popover: {
                title: 'Empleados',
                description:
                    'Crea y administra a tus repartidores y personal operativo.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-customers.index"]',
            popover: {
                title: 'Clientes',
                description:
                    'Registra y consulta la información, direcciones y contactos de tus clientes.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-customer-categories.index"]',
            popover: {
                title: 'Categorías de Clientes',
                description:
                    'Agrupa tus clientes (ej. Hogar, Tiendas, Empresas) para asignar precios diferenciados.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-products.index"]',
            popover: {
                title: 'Productos',
                description:
                    'Gestiona tu catálogo de botellones, agua y otros productos junto con sus precios y stock.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-inventory-movements.index"]',
            popover: {
                title: 'Movimientos de Inventario',
                description:
                    'Controla las entradas, salidas y ajustes de stock en bodega.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-purchases.index"]',
            popover: {
                title: 'Compras',
                description:
                    'Registra las compras de insumos y mercadería a tus proveedores.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-delivery-routes.index"]',
            popover: {
                title: 'Rutas',
                description:
                    'Organiza las zonas o sectores de entrega para asignar a tus repartidores.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-trips.index"]',
            popover: {
                title: 'Crear Viajes',
                description:
                    'Asigna un repartidor, una ruta y la carga inicial de productos para salir a vender.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-admin.sales.index"]',
            popover: {
                title: 'Historial de Ventas',
                description:
                    'Consulta todas las ventas realizadas por tus repartidores y sus comprobantes.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-admin.shifts.index"]',
            popover: {
                title: 'Historial de Cierres',
                description:
                    'Revisa los cuadres de caja diarios, efectivo entregado, transferencias y gastos.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-admin.receivables.index"]',
            popover: {
                title: 'Cuentas por Cobrar',
                description:
                    'Lleva el control de los clientes que tienen saldos pendientes o ventas a crédito.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="menu-admin.receivables.history"]',
            popover: {
                title: 'Auditoría de Cobros',
                description:
                    'Verifica el historial de abonos y pagos recibidos para cada cuenta pendiente.',
                side: 'right',
                align: 'center',
            },
        },
        {
            element: '[data-tour="mobile-menu-btn"]',
            popover: {
                title: 'Menú Principal',
                description:
                    'Toca este botón en cualquier momento para acceder a todos los módulos de tu empresa.',
                side: 'top',
                align: 'center',
            },
        },
        
        {
            element: '[data-tour="header-notifications"]',
            popover: {
                title: 'Notificaciones en Vivo',
                description:
                    'Recibe alertas instantáneas de cierres de caja, viajes iniciados y cobros registrados por tus repartidores.',
                side: 'bottom',
                align: 'end',
            },
        },
    ],
    empleado: [
        {
            element: '[data-tour="ir-turno-pos"]',
            popover: {
                title: '1. Turno Asignado y POS',
                description:
                    'Ingresa aquí para ver tu ruta del día, abrir el punto de venta (POS) y registrar tus ventas y cobranzas.',
                side: 'bottom',
                align: 'start',
            },
        },
        {
            element: '[data-tour="resumen-efectivo"]',
            popover: {
                title: '2. Efectivo Neto en Mano',
                description:
                    'Revisa en tiempo real cuánto dinero físico llevas cobrado, además de tus transferencias y gastos del turno.',
                side: 'left',
                align: 'start',
            },
        },
        {
            element: '[data-tour="registrar-gasto"]',
            popover: {
                title: '3. Registrar Gasto',
                description:
                    'Anota aquí cualquier gasto o viático de la ruta (combustible, alimentación, etc.) para que se descuente en tu cuadre.',
                side: 'top',
                align: 'start',
            },
        },
        {
            element: '[data-tour="cerrar-jornada"]',
            popover: {
                title: '4. Cerrar Jornada',
                description:
                    'Al terminar tu ruta, usa este botón para hacer tu cierre de caja y reportar el efectivo entregado.',
                side: 'top',
                align: 'end',
            },
        },
        {
            element: '[data-tour="resumen-envases"]',
            popover: {
                title: '5. Envases e Inventario',
                description:
                    'Controla cuántas unidades has vendido hoy y cuántos envases retornables has recuperado.',
                side: 'top',
                align: 'start',
            },
        },
        {
            element: '[data-tour="consultas-rapidas"]',
            popover: {
                title: '6. Consultas Rápidas',
                description:
                    'Accede rápidamente a tu historial de ventas y a tus turnos o cierres pasados cuando lo necesites.',
                side: 'top',
                align: 'start',
            },
        },
        {
            element: '[data-tour="sidebar-menu"]',
            popover: {
                title: 'Menú Lateral',
                description:
                    'Aquí encuentras tus rutas, clientes por visitar, gastos, cierres e historial.',
                side: 'right',
                align: 'start',
            },
        },
        {
            element: '[data-tour="mobile-menu-btn"]',
            popover: {
                title: 'Más Opciones',
                description:
                    'Desde el menú inferior puedes ir a tus cuentas por cobrar, clientes por visitar e historial.',
                side: 'top',
                align: 'center',
            },
        },
        {
            element: '[data-tour="header-notifications"]',
            popover: {
                title: 'Notificaciones',
                description:
                    'Aquí verás avisos importantes sobre tus rutas y viajes asignados.',
                side: 'bottom',
                align: 'end',
            },
        },
    ],
};

const HIDE_GUIDE_ROUTES = {
    admin: 'user.hide-trip-guide',
    empleado: 'repartidor.hide-trip-guide',
};

export function useAppTour({ role = 'empleado', showTripGuide = false } = {}) {
    const driverRef = useRef(null);
    const shouldPersistRef = useRef(showTripGuide);

    useEffect(() => {
        shouldPersistRef.current = showTripGuide;
    }, [showTripGuide]);

    const persistHideGuide = useCallback(() => {
        if (!shouldPersistRef.current) return;
        const routeName = HIDE_GUIDE_ROUTES[role];
        if (!routeName) return;

        shouldPersistRef.current = false;
        router.post(
            route(routeName),
            {},
            { preserveScroll: true, preserveState: true }
        );
    }, [role]);

    const createDriver = useCallback(() => {
        const rawSteps = TOUR_STEPS[role] || [];
        const steps = rawSteps.filter((step) => {
            const el = document.querySelector(step.element);
            return el && el.offsetParent !== null;
        });

        const driverObj = driver({
            showProgress: true,
            allowClose: true,
            overlayClickBehavior: 'close',
            nextBtnText: 'Siguiente',
            prevBtnText: 'Anterior',
            doneBtnText: '¡Entendido!',
            progressText: 'Paso {{current}} de {{total}}',
            steps,
            onDestroyStarted: () => {
                persistHideGuide();
                driverObj.destroy();
            },
        });

        driverRef.current = driverObj;
        return driverObj;
    }, [role, persistHideGuide]);

    const startTour = useCallback(() => {
        const driverObj = createDriver();
        if (driverObj.getConfig().steps?.length) {
            driverObj.drive();
        }
    }, [createDriver]);

    useEffect(() => {
        if (!showTripGuide) return;

        const timer = setTimeout(() => {
            startTour();
        }, 400);

        return () => {
            clearTimeout(timer);
            driverRef.current?.destroy();
        };
    }, [showTripGuide, startTour]);

    return { startTour };
}