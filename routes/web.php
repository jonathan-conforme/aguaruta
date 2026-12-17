<?php

use App\Http\Controllers\Admin\CustomerCategoryController;
use App\Http\Controllers\Admin\CustomerController;
use App\Http\Controllers\Admin\DashboardController as AdminDashboardController;
use App\Http\Controllers\Admin\DeliveryRouteController;
use App\Http\Controllers\Admin\EmployeeController;
use App\Http\Controllers\Admin\InventoryMovementController;
use App\Http\Controllers\Admin\ProductsController;
use App\Http\Controllers\Admin\PurchaseController;
use App\Http\Controllers\Admin\ReportController;
use App\Http\Controllers\Admin\ShiftsController as AdminShiftsController;
use App\Http\Controllers\Admin\SriController;
use App\Http\Controllers\Admin\SubscriptionController;
use App\Http\Controllers\Admin\SupplierController;
use App\Http\Controllers\Admin\TripController;
use App\Http\Controllers\Auth\PasswordChangeController;
use App\Http\Controllers\Empleados\CustomerController as EmpleadoCustomerController;
use App\Http\Controllers\Empleados\DashboardController as EmpleadosDashboardController;
use App\Http\Controllers\Empleados\DeliveryController;
use App\Http\Controllers\Empleados\ExpenseController;
use App\Http\Controllers\Empleados\OpportunityController;
use App\Http\Controllers\Empleados\ReceivableController;
use App\Http\Controllers\Empleados\SaleController as EmpleadoSaleController;
use App\Http\Controllers\Empleados\ShiftsController;
use App\Http\Controllers\Empleados\TripController as EmpleadoTripController;
use App\Http\Controllers\Onboarding\CompanySetupController;
use App\Http\Controllers\Onboarding\OnboardingController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\SuperAdmin\CompanyController;
use App\Http\Controllers\SuperAdmin\DashboardController as SuperAdminDashboardController;
use App\Http\Controllers\SuperAdmin\EmployeeCategoryController;
use Illuminate\Notifications\DatabaseNotification;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return redirect()->route('login');
});

Route::middleware(['auth'])->group(function () {
    Route::get('/change-password', [PasswordChangeController::class, 'show'])->name('password.change');
    Route::post('/change-password', [PasswordChangeController::class, 'update'])->name('password.change.update');

});

Route::middleware(['auth', 'otp.verified'])->group(function () {
    Route::get('/onboarding/empresa', [CompanySetupController::class, 'create'])->name('onboarding.company.create');
    Route::post('/onboarding/empresa', [CompanySetupController::class, 'store'])->name('onboarding.company.store');

    Route::get('/onboarding', [OnboardingController::class, 'index'])->name('onboarding.index');
    Route::post('/onboarding/step/{step}', [OnboardingController::class, 'saveStep'])->name('onboarding.step.save');
    Route::post('/onboarding/products', [OnboardingController::class, 'storeProduct'])->name('onboarding.products.store');
    Route::post('/onboarding/employees', [OnboardingController::class, 'storeEmployee'])->name('onboarding.employees.store');
});

Route::middleware(['auth', 'check.password.changed'])->group(function () {

    Route::get('/dashboard', function () {
        $role = auth()->user()->role;

        if ($role === 'super_admin') {
            return redirect()->route('superadmin.dashboard');
        } elseif ($role === 'admin') {
            return redirect()->route('admin.dashboard');
        } else {
            return redirect()->route('repartidor.dashboard');
        }
    })->middleware(['auth', 'verified', 'check.company'])->name('dashboard');

    Route::middleware('auth')->group(function () {
        Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
        Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
        Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');

        Route::post('/notifications/{notification}/read', function (DatabaseNotification $notification) {
            if ($notification->notifiable_id === auth()->id()) {
                $notification->markAsRead();
            }

            return back();
        })->name('notifications.read');
    });

    // ==========================================
    // 🏢 RUTAS EXCLUSIVAS DEL CLIENTE (Super Admin)
    // ==========================================
    Route::middleware(['auth', 'verified', 'role:super_admin'])->group(function () {
        Route::get('/superadmin/dashboard', [SuperAdminDashboardController::class, 'index'])
            ->name('superadmin.dashboard');
        Route::resource('companies', CompanyController::class);
        Route::resource('employee-categories', EmployeeCategoryController::class);
        Route::patch('companies/{company}/toggle', [CompanyController::class, 'toggleStatus'])
            ->name('companies.toggle');

        // Nuevas rutas de gestión rápida y auditoría
        Route::post('companies/{company}/renew', [CompanyController::class, 'renew'])
            ->name('companies.renew');
        Route::post('companies/{company}/resend-activation', [CompanyController::class, 'resendActivation'])
            ->name('companies.resend-activation');
        Route::get('companies/{company}/audit', [CompanyController::class, 'audit'])
            ->name('companies.audit');

        // Modo Soporte (Impersonation)
        Route::post('companies/{company}/impersonate', [CompanyController::class, 'impersonate'])
        ->name('companies.impersonate');

    });

    Route::middleware(['auth'])
    ->post('/impersonate/leave', [CompanyController::class, 'leaveImpersonation'])
    ->name('impersonate.leave');

    Route::get('/suscripcion-vencida', function () {
        return Inertia::render('SuperAdmin/Subscription/Expired');
    })->name('subscription.expired');

    // ==========================================
    // 🏢 RUTAS EXCLUSIVAS DEL CLIENTE (ADMIN)
    // ==========================================

    Route::middleware(['auth', 'verified', 'role:admin', 'check.company'])->group(function () {
        Route::resource('employees', EmployeeController::class);
        Route::get('/admin/dashboard', [AdminDashboardController::class, 'index'])->name('admin.dashboard');
        Route::patch('/employees/{employee}/toggle-status', [EmployeeController::class, 'toggleStatus'])
            ->name('employees.toggle-status');
        Route::resource('customer-categories', CustomerCategoryController::class);
        Route::resource('products', ProductsController::class);
        Route::resource('customers', CustomerController::class);
        Route::resource('inventory-movements', InventoryMovementController::class);
        Route::resource('suppliers', SupplierController::class);
        Route::resource('purchases', PurchaseController::class);
        Route::resource('trips', TripController::class);
        Route::resource('delivery-routes', DeliveryRouteController::class);
        Route::patch('/delivery-routes/{route}/toggle', [DeliveryRouteController::class, 'toggle'])->name('delivery-routes.toggle');
        Route::resource('shifts', AdminShiftsController::class);
        Route::get('/admin/sales', [EmpleadoSaleController::class, 'index'])->name('admin.sales.index');
        Route::get('/shifts', [AdminShiftsController::class, 'index'])
            ->name('admin.shifts.index');
        Route::get('/mi-plan', [SubscriptionController::class, 'index'])
            ->name('subscription.index');

        // Reportes Admin
        Route::get('/admin/reports/sales/download', [ReportController::class, 'downloadSalesReport'])
            ->name('admin.reports.sales.download');
        Route::get('/admin/reports/shifts/download', [ReportController::class, 'downloadShiftsReport'])
            ->name('admin.reports.shifts.download');
        Route::get('/admin/reports/inventory/download', [ReportController::class, 'downloadInventoryReport'])
            ->name('admin.reports.inventory.download');

        // Exportar Turnos a PDF (Admin)
        Route::get('/admin/shifts/export/pdf', [AdminShiftsController::class, 'exportPdf'])
            ->name('admin.shifts.export.pdf');

        Route::post('/employees/{employee}/reset-password', [EmployeeController::class, 'resetPassword'])
            ->name('employees.reset-password');
        // Route::get('/shifts/export/pdf', [AdminShiftsController::class, 'exportPdf'])
        // ->name('admin.shifts.export.pdf');

        Route::get('/admin/receivables', [ReceivableController::class, 'index'])->name('admin.receivables.index');
        Route::get('/admin/receivables/history', [ReceivableController::class, 'history'])->name('admin.receivables.history');
        Route::post('/admin/receivables/{sale}/payments', [ReceivableController::class, 'storePayment'])->name('admin.receivables.payment');
        // Ruta directa a la vista cortina del SRI para el 2 MVP
        // Ruta directa a la vista del SRI
        Route::get('/sri', [SriController::class, 'index'])->name('sri.index');
        Route::get('/help', function () {
            return Inertia::render('Admin/Help/Index');
        })->name('help.index');

        //
        Route::post('/admin/hide-trip-guide', [AdminDashboardController::class, 'hideTripGuide'])
        ->name('user.hide-trip-guide');
    });

    // ==========================================
    // 🏢 RUTAS EXCLUSIVAS DEL CLIENTE (REPARTIDOR)
    // ==========================================

    Route::middleware(['auth', 'verified', 'role:empleado', 'check.company'])
        ->prefix('empleado') // Opcional: puedes cambiar el prefijo a empleado también
        ->name('repartidor.') // Si cambias este nombre, recuerda cambiarlo en tu botón de React
        ->group(function () {

            // 1. Dashboard del repartidor
            Route::get('/dashboard', [EmpleadosDashboardController::class, 'index'])->name('dashboard');
            // 1. Gestión de su ruta/viaje del día (Usando DeliveryController)
            Route::get('/trips', [DeliveryController::class, 'index'])->name('trips.index');
            // El repartidor crea su propio viaje
            Route::get('/trips/create', [EmpleadoTripController::class, 'create'])->name('trips.create');
            Route::post('/trips', [EmpleadoTripController::class, 'store'])->name('trips.store');
            // Clientes habituales y próximas compras
            Route::get('/opportunities', [OpportunityController::class, 'index'])->name('opportunities.index');
            Route::patch('/customers/{customer}/location', [EmpleadoCustomerController::class, 'updateLocation'])->name('customers.location');
            // Alta de clientes desde el viaje activo
            Route::post('/trips/{trip}/customers', [EmpleadoCustomerController::class, 'store'])->name('trips.customers.store');
            Route::post('/trips/{trip}/start', [DeliveryController::class, 'start'])->name('trips.start');
            Route::post('/trips/{trip}/complete', [DeliveryController::class, 'complete'])->name('trips.complete');

            // 2. El Punto de Venta (POS) (Usando SaleController de Empleados)
            Route::get('/trips/{trip}/sales/create', [EmpleadoSaleController::class, 'create'])->name('sales.create');
            Route::post('/sales', [EmpleadoSaleController::class, 'store'])->name('sales.store');

            // 3. RUTAS DE APERTURA DE CAJA (SHIFTS)
            Route::get('/shifts/create', [ShiftsController::class, 'create'])->name('shifts.create');
            Route::post('/shifts', [ShiftsController::class, 'store'])->name('shifts.store');
            Route::get('/sales', [EmpleadoSaleController::class, 'index'])->name('sales.index');

            // 4. RUTAS DE CIERRE DE CAJA
            Route::get('/shifts/close', [ShiftsController::class, 'showClosure'])->name('shifts.close');
            Route::post('/shifts/close', [ShiftsController::class, 'storeClosure'])->name('shifts.storeClosure');

            // 5. Historial de turnos del repartidor
            Route::get('/shifts', [ShiftsController::class, 'index'])->name('shifts.index');

            // 6. Rutas para gastos (ExpenseController)
            Route::get('/expenses/create/{trip}', [ExpenseController::class, 'create'])
                ->name('expenses.create');
            Route::post('/expenses', [ExpenseController::class, 'store'])
                ->name('expenses.store');
            Route::get('/shifts/export/pdf', [ShiftsController::class, 'exportPdf'])
                ->name('shifts.export.pdf');
            Route::get('/receivables', [ReceivableController::class, 'index'])->name('receivables.index');
            Route::get('/receivables/history', [ReceivableController::class, 'history'])->name('receivables.history');
            Route::post('/receivables/{sale}/payments', [ReceivableController::class, 'storePayment'])->name('receivables.payment');
            Route::get('/reports/sales/download', [ReportController::class, 'downloadSalesReport'])
                ->name('reports.sales.download');

            //ruta para tour
            Route::post('/hide-trip-guide', [EmpleadosDashboardController::class, 'hideTripGuide'])
            ->name('hide-trip-guide');

        });

});
            // Rutas Públicas Informativas
            Route::inertia('/terminos', 'Legal/Terms')->name('legal.terms');
            Route::inertia('/privacidad', 'Legal/Privacy')->name('legal.privacy');

require __DIR__.'/auth.php';
