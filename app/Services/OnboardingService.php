<?php

namespace App\Services;

use App\Models\Company;
use App\Models\CustomerCategory;
use App\Models\Employee;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;

class OnboardingService
{
    public function __construct(
        private CompanyService $companyService
    ) {}

    public function advanceToStep(Company $company, int $nextStep): void
    {
        $company->update([
            'onboarding_step' => max($company->onboarding_step, $nextStep),
        ]);
    }

    public function updateCompanyProfile(Company $company, array $data): void
    {
        $data['onboarding_step'] = max($company->onboarding_step, 3);
        $this->companyService->updateCompany($company, $data);
    }

    public function saveCommercialConfig(Company $company, array $data): void
    {
        DB::transaction(function () use ($company, $data) {
            $company->update([
                'sri_accounting_obliged' => (bool) ($data['sri_accounting_obliged'] ?? false),
                'sri_rimpe_type' => $data['sri_rimpe_type'] ?? null,
                'onboarding_step' => max($company->onboarding_step, 4),
            ]);

            if (! empty($data['default_categories'])) {
                foreach ($data['default_categories'] as $catName) {
                    CustomerCategory::firstOrCreate([
                        'company_id' => $company->id,
                        'name' => trim($catName),
                    ]);
                }
            }
        });
    }

    public function completeOnboarding(Company $company): void
    {
        $company->update([
            'onboarding_step' => 6,
            'onboarding_completed_at' => now(),
        ]);

        // Activa el flujo guiado para crear la primera ruta y luego el primer viaje
        session(['onboarding_guide' => 'create_route']);
    }

    public function registerInitialEmployee(Company $company, array $data, bool $createUserAccount): Employee
    {
        return DB::transaction(function () use ($company, $data, $createUserAccount) {
            $employee = Employee::create([
                'company_id' => $company->id,
                'employee_category_id' => $data['employee_category_id'],
                'identification' => $data['identification'],
                'first_name' => $data['first_name'],
                'last_name' => $data['last_name'],
                'email' => $data['email'] ?? null,
                'phone' => $data['phone'] ?? null,
                'is_active' => true,
            ]);

            if ($createUserAccount) {
                User::create([
                    'company_id' => $company->id,
                    'name' => trim($data['first_name'] . ' ' . $data['last_name']),
                    'email' => $data['identification'],
                    'password' => Hash::make($data['identification']),
                    'role' => 'empleado',
                    'is_active' => true,
                    'password_changed' => false, // Fuerza cambio de clave al primer ingreso
                ]);
            }

            return $employee;
        });
    }
}