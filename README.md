# AquaRutaTech

Sistema web multiempresa para purificadoras y repartidoras de agua en Ecuador. Cada empresa administra sus clientes, rutas, viajes, ventas, inventario y caja desde una misma plataforma, y los repartidores trabajan desde el celular.

## Funcionalidades

### Repartidor

- Crear su viaje del día, iniciarlo y completarlo.
- Punto de venta en ruta, con precios por categoría de cliente y control de envases.
- Registrar clientes durante la venta, con su ubicación GPS.
- **Clientes por visitar:** estimación de la próxima compra, ubicación en el mapa, llamada, WhatsApp y cómo llegar.
- Avisos en la campana de la app sobre clientes que podrían necesitar reposición.
- Gastos de viaje, cuentas por cobrar y cierre de caja.

### Administrador de la empresa

- Empleados, clientes, categorías de precio y rutas de entrega.
- Productos, movimientos de inventario, proveedores y compras.
- Viajes, ventas, turnos de caja y cuentas por cobrar.
- Reportes en PDF.
- La pantalla del SRI está preparada para una fase posterior.

### Super administrador

- Alta, activación y suscripción de empresas.
- Categorías de empleados.
- Planes y límites, definidos en `config/plans.php`.

## Tecnologías

| Parte | Herramientas |
|---|---|
| Backend | PHP 8.2+, Laravel 12, Sanctum |
| Frontend | React 18, Inertia 2, Tailwind CSS 3, Material Tailwind |
| Compilación | Vite 6, PWA instalable |
| Mapas | OpenStreetMap incrustado y enlaces a Google Maps (sin clave de API) |
| Otros | DomPDF, Spatie Backup, notificaciones de respaldo por Telegram |

## Requisitos

- PHP 8.2 o superior con la extensión `bcmath`, además de las habituales de Laravel.
- Composer 2.
- Node.js 20 o superior y npm.
- SQLite para desarrollo, o MySQL / MariaDB.

## Instalación local

```bash
git clone https://github.com/jonathan-conforme/aguaruta.git
cd aguaruta
composer install
cp .env.example .env
php artisan key:generate
```

Agrega en `.env` los datos del super administrador:

```dotenv
APP_NAME=AquaRutaTech
APP_URL=http://localhost:8000

SUPER_ADMIN_RUC=
SUPER_ADMIN_EMAIL=
SUPER_ADMIN_PASSWORD=
```

Si usas SQLite, crea el archivo `database/database.sqlite`. Luego:

```bash
php artisan migrate --seed
php artisan storage:link
npm ci
npm run build
php artisan serve
```

Para desarrollar con recarga automática, deja `npm run dev` abierto en otra terminal.

Se inicia sesión con **RUC de la empresa, correo y contraseña**. Desde la cuenta de super administrador se crean las empresas.

## Estimación de próxima compra

Se calcula con el promedio de días entre las últimas compras de cada cliente; varias ventas en un mismo día cuentan como una. Con menos de 3 días de compra no se estima. Es una referencia, no una certeza. Los rangos se ajustan en `config/reposicion.php`.

Los avisos de la campana se generan cuando el repartidor abre la app, una vez al día. No requieren cron.

## Ubicación y mapas

El navegador solo permite usar el GPS en `localhost` o con **HTTPS**. Las imágenes del mapa necesitan conexión a internet.

## Pruebas

```bash
php artisan test
```

Usan SQLite en memoria. Ejecuta `npm run build` antes, porque las pruebas de pantallas necesitan los archivos compilados.

## Despliegue en producción

- Define `APP_ENV=production` y `APP_DEBUG=false`, y usa HTTPS.
- Ejecuta `composer install --no-dev --optimize-autoloader` y `php artisan migrate --force`.
- Compila con `npm run build`. Si el hosting no tiene Node.js, compila en tu equipo y sube `public/build`.
- Ejecuta `php artisan config:cache`, `route:cache` y `view:cache`.
- **Opcional:** los respaldos automáticos (`routes/console.php`) sí necesitan el cron de Laravel. Para avisos de respaldo, configura `TELEGRAM_BOT_TOKEN` y `TELEGRAM_CHAT_ID`.

## Estructura principal

```
app/Http/Controllers/   Admin, Empleados, SuperAdmin, Auth
app/Services/           Lógica de negocio
app/Models/             Modelos; CompanyScope separa los datos por empresa
resources/js/Pages/     Pantallas React
routes/web.php          Rutas por rol
tests/Feature/          Pruebas
```

## Limitaciones conocidas

- No se pueden registrar ventas sin conexión.
- Los clientes todavía no pueden hacer pedidos desde la app.
