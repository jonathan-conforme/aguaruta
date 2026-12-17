<?php

namespace App\Http\Controllers\Onboarding;

use App\Http\Controllers\Controller;
use App\Rules\ValidarRucEcuador;
use App\Services\CompanyService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class CompanySetupController extends Controller
{
    public function __construct(private CompanyService $companyService) {}

    public function create(Request $request): Response|RedirectResponse
    {
        $user = $request->user();

        if ($user->role === 'super_admin') {
            return redirect()->route('superadmin.dashboard');
        }

        if ($user->company_id) {
            return redirect()->route('onboarding.index');
        }

        return Inertia::render('Auth/SetupCompany', [
            'userEmail' => $user->email,
            'userName' => $user->name,
            'basicPlan' => config('plans.basico'),
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $user = $request->user();

        if ($user->company_id) {
            return redirect()->route('onboarding.index');
        }

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'phone' => ['required', 'string', 'max:20'],
            'whatsapp_number' => ['nullable', 'string', 'max:20'],
            'email' => ['nullable', 'email', 'max:255', 'unique:companies,email'],
            'address' => ['required', 'string', 'max:255'],
            'city' => ['required', 'string', 'max:120'],
            'ruc_number' => ['nullable', 'string', 'size:13', 'unique:companies,ruc_number', new ValidarRucEcuador],
            'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        $this->companyService->registerSelfServiceCompany($user, $validated);

        return redirect()->route('onboarding.index')
            ->with('success', '¡Distribuidora creada! Tienes 15 días gratuitos del Plan Básico Esencial.');
    }
}