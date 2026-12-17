Necesito evolucionar el panel de Super Administrador de mi SaaS AquaRutaTech (Laravel 12, Inertia.js, React y Material Tailwind) siguiendo nuestra arquitectura Request -> Controller -> Service.

Actualmente ya tengo:
- Modelo `Company` con los planes: `basico`, `basico_pro`, `premium`, `empresarial`, `vip`, además de `subscription_ends_at`, `is_active`, `whatsapp_number`, `ruc_number` y `onboarding_completed_at`.
- Modelo `User` con `role` (`super_admin`, `admin`, `repartidor`, etc.), `activation_token`, `activation_expires_at`, `accepted_terms_and_privacy`, `legal_accepted_at` y `legal_accepted_ip`.
- Vistas en React: `SuperAdmin/Dashboard.jsx` y `SuperAdmin/Companies/Index.jsx`, `Create.jsx`, `Edit.jsx`.

Quiero implementar las siguientes mejoras paso a paso:

1. **En el Dashboard del Super Administrador (`SuperAdmin/Dashboard.jsx` y su controlador):**
   - Reemplazar el banner de "Módulo en Desarrollo" y los contadores estáticos por KPIs reales del SaaS:
     * Empresas totales, activas, en periodo de prueba (trial) y con suscripción vencida (`subscription_ends_at < now()`).
     * Ingresos Mensuales Estimados (MRR) calculados según el plan activo de cada empresa.
   - Agregar un widget de **"Vencimientos Próximos (próximos 7 días y vencidas)"** con botón directo para abrir WhatsApp con mensaje prellenado de recordatorio de pago (`whatsapp_number`) y un botón de acción rápida para **renovar +30 días**.
   - Agregar un widget de **"Autorregistros con Onboarding Incompleto"** (`onboarding_completed_at === null`) para hacer seguimiento comercial por WhatsApp.
   - Conectar los "Accesos Directos" reales hacia `companies.index` y creación rápida de empresa.

2. **En Gestión de Empresas (`SuperAdmin/Companies/Index.jsx` y `CompanyController` / `CompanyService`):**
   - Agregar buscador por nombre, RUC o correo, y filtros rápidos por estado (`todas`, `activas`, `por_vencer`, `vencidas`, `inactivas`) y por plan.
   - Implementar la acción **"Renovar +30 días"** en 1 clic (que sume 30 días a `subscription_ends_at` si sigue vigente, o sume 30 días desde `now()` si ya venció, y reactive `is_active = true`).
   - Implementar la acción **"Reenviar enlace de activación"** para regenerar `activation_token` y `activation_expires_at` y reenviar el correo de bienvenida a administradores que aún no activan su cuenta.
   - Agregar un modal/drawer de **"Detalle y Auditoría de Empresa"** donde se vea el uso actual vs. límites de su plan (empleados, clientes, rutas), el método de registro (Google o correo) y la fecha/IP de aceptación legal (`legal_accepted_at`, `legal_accepted_ip`).
   - Unificar las etiquetas visuales de los planes entre `Index.jsx`, `Create.jsx` y `Edit.jsx` (por ejemplo, que `basico` se muestre consistente en todos lados) y actualizar el texto de `Create.jsx` para reflejar el envío de enlace de activación.

3. **Modo Soporte (Impersonation / "Entrar como Empresa"):**
   - Permitir al `super_admin` iniciar sesión temporalmente como el `admin` de una empresa desde `Companies/Index.jsx` para dar soporte técnico, mostrando un banner superior fijo con botón para **"Volver a Super Admin"** de forma segura.

Por favor, empieza entregándome el plan de rutas, el `SuperAdminDashboardController` (o servicio de métricas) y la actualización completa de `SuperAdmin/Dashboard.jsx`. Luego avanzaremos con `Companies/Index.jsx` y el modo soporte.