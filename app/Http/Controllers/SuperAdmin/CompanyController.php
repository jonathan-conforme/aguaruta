<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreCompanyRequest;
use App\Http\Requests\UpdateCompanyRequest;
use App\Models\Company;
use App\Models\User;
use App\Services\CompanyService;
use Illuminate\Database\QueryException;
use Illuminate\Http\Request;
use App\Http\Requests\RenewSubscriptionRequest;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class CompanyController extends Controller
{
    protected CompanyService $companyService;

    public function __construct(CompanyService $companyService)
    {
        $this->companyService = $companyService;
    }

    public function index(Request $request)
    {
        $filters = $request->only(['search', 'status', 'plan']);
        $companies = $this->companyService->getFilteredCompanies($filters);

        $availablePlans = collect(config('plans', []))->map(function ($details, $key) {
            return [
                'id' => $key,
                'price' => $details['price'] ?? 0,
                'name' => CompanyService::PLAN_LABELS[$key] ?? ucfirst($key),
            ];
        })->values();

        return Inertia::render('SuperAdmin/Companies/Index', [
            'companies' => $companies,
            'availablePlans' => $availablePlans,
            'filters' => [
                'search' => $filters['search'] ?? '',
                'status' => $filters['status'] ?? 'todas',
                'plan' => $filters['plan'] ?? 'todos',
            ],
        ]);
    }

    public function create()
    {
        return Inertia::render('SuperAdmin/Companies/Create');
    }

    public function store(StoreCompanyRequest $request)
    {
        $data = $request->validated();
        $data['legal_accepted_ip'] = $request->ip();

        $this->companyService->createCompany($data);

        return redirect()->route('companies.index')->with('success', 'Empresa registrada y enlace de activación enviado.');
    }

    public function update(UpdateCompanyRequest $request, Company $company)
    {
        $this->companyService->updateCompany($company, $request->validated());

        return redirect()->route('companies.index')->with('success', 'Empresa actualizada correctamente.');
    }

    public function destroy(Company $company)
    {
        try {
            $company->delete();

            return redirect()->route('companies.index')
                ->with('success', 'Empresa eliminada correctamente.');
        } catch (QueryException $e) {
            return back()->with(
                'error',
                "No se puede eliminar \"{$company->name}\" porque ya tiene historial operativo (compras, productos o ventas). Te recomendamos desactivarla en su lugar."
            );
        }
    }

    public function toggleStatus(Company $company)
    {
        $company->update(['is_active' => ! $company->is_active]);

        return back()->with('success', 'Estado actualizado.');
    }

    public function renew(RenewSubscriptionRequest $request, Company $company)
{
    $validated = $request->validated();
    $days = $validated['days'] ?? 30;

    $this->companyService->renewSubscription(
        $company,
        $days,
        isset($validated['amount']) ? (float) $validated['amount'] : null,
        $validated['payment_method'] ?? 'transferencia',
        $validated['reference'] ?? null
    );

    return back()->with('success', "Suscripción de {$company->name} renovada por +{$days} días y pago registrado.");
}

    public function resendActivation(Company $company)
    {
        $result = $this->companyService->resendActivationLink($company);

        return back()->with($result['ok'] ? 'success' : 'warning', $result['message']);
    }

    public function audit(Company $company)
    {
        return response()->json(
            $this->companyService->getAuditData($company)
        );
    }

    /**
     * Modo Soporte: Inicia sesión temporalmente como el admin de la empresa.
     */
    public function impersonate(Company $company)
    {
        $admin = $company->users()->where('role', 'admin')->first();

        if (! $admin) {
            return back()->with('error', 'Esta empresa no tiene un administrador para ingresar.');
        }

        if (! session()->has('impersonator_id')) {
            session()->put('impersonator_id', Auth::id());
        }

        Auth::login($admin);

        return redirect()->route('admin.dashboard')
            ->with('info', "Has ingresado en Modo Soporte como {$admin->name} ({$company->name}).");
    }

    /**
     * Sale del Modo Soporte y regresa al Super Admin.
     */
    public function leaveImpersonation()
    {
        $impersonatorId = session()->pull('impersonator_id');

        if (! $impersonatorId) {
            return redirect()->route('dashboard');
        }

        $superAdmin = User::find($impersonatorId);

        if ($superAdmin && $superAdmin->role === 'super_admin') {
            Auth::login($superAdmin);

            return redirect()->route('companies.index')
                ->with('success', 'Regresaste al panel de Super Administrador.');
        }

        return redirect()->route('login');
    }
}
