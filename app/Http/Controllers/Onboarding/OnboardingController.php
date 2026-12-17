<?php

namespace App\Http\Controllers\Onboarding;

use App\Http\Controllers\Controller;
use App\Http\Requests\Onboarding\SaveOnboardingStepRequest;
use App\Http\Requests\Onboarding\StoreOnboardingEmployeeRequest;
use App\Http\Requests\Onboarding\StoreOnboardingProductRequest;
use App\Models\CustomerCategory;
use App\Models\Employee;
use App\Models\EmployeeCategory;
use App\Models\Product;
use App\Services\OnboardingService;
use App\Services\PlanService;
use App\Services\ProductsService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class OnboardingController extends Controller
{
    public function __construct(
        private OnboardingService $onboardingService,
        private ProductsService $productsService,
        private PlanService $planService
    ) {}

    public function index(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->role === 'super_admin') {
            return redirect()->route('superadmin.dashboard');
        }

        if ($user->role !== 'admin') {
            return redirect()->route('dashboard');
        }

        $company = $user->company;
        if (! $company) {
            return redirect()->route('onboarding.company.create');
        }

        return Inertia::render('Onboarding/Wizard', [
            'company' => $company,
            'planConfig' => $company->planConfig(),
            'products' => Product::orderBy('id', 'desc')->get(),
            'employees' => Employee::with('category', 'user')->orderBy('id', 'desc')->get(),
            'employeeCategories' => EmployeeCategory::orderBy('name', 'asc')->get(),
            'customerCategories' => CustomerCategory::orderBy('name', 'asc')->get(),
        ]);
    }

    public function saveStep(SaveOnboardingStepRequest $request, int $step): RedirectResponse
    {
        $company = $request->user()->company;
        $validated = $request->validated();

        switch ($step) {
            case 1:
                $this->onboardingService->advanceToStep($company, 2);
                break;

            case 2:
                $this->onboardingService->updateCompanyProfile($company, $validated);
                break;

            case 3:
                $validated['sri_accounting_obliged'] = $request->boolean('sri_accounting_obliged');
                $this->onboardingService->saveCommercialConfig($company, $validated);
                break;

            case 4:
                $this->onboardingService->advanceToStep($company, 5);
                break;

            case 5:
                $this->onboardingService->advanceToStep($company, 6);
                break;

            case 6:
                $this->onboardingService->completeOnboarding($company);

                return redirect()->route('delivery-routes.index')
                    ->with('success', '¡Configuración completada! Paso siguiente: crea tu primera ruta de reparto.');
        }

        return back()->with('success', 'Progreso guardado correctamente.');
    }

    public function storeProduct(StoreOnboardingProductRequest $request): RedirectResponse
    {
        $company = $request->user()->company;

        if ($this->planService->hasReachedLimit($company, 'products', Product::count())) {
            $limit = $this->planService->getLimit($company, 'products');
            return back()->with('error', $this->planService->getLimitErrorMessage($company->plan, 'products', $limit));
        }

        $validated = $request->validated();
        $validated['requires_return'] = $request->boolean('requires_return');
        $this->productsService->createProduct($validated);

        return back()->with('success', 'Producto agregado al catálogo inicial.');
    }

    public function storeEmployee(StoreOnboardingEmployeeRequest $request): RedirectResponse
    {
        $company = $request->user()->company;
        $createAccount = $request->boolean('create_user_account');

        $currentEmployeesCount = $company->employees()->where('is_active', true)->count();
        if ($this->planService->hasReachedLimit($company, 'employees', $currentEmployeesCount)) {
            $limit = $this->planService->getLimit($company, 'employees');
            return back()->with('error', $this->planService->getLimitErrorMessage($company->plan, 'employees', $limit));
        }

        if ($createAccount) {
            $currentUsersCount = $company->users()
                ->where('role', '!=', 'admin')
                ->where('is_active', true)
                ->count();

            if ($this->planService->hasReachedLimit($company, 'app_users', $currentUsersCount)) {
                $limit = $this->planService->getLimit($company, 'app_users');
                return back()->with('error', $this->planService->getLimitErrorMessage($company->plan, 'app_users', $limit));
            }
        }

        $this->onboardingService->registerInitialEmployee($company, $request->validated(), $createAccount);

        return back()->with('success', 'Miembro del equipo registrado correctamente.');
    }
}