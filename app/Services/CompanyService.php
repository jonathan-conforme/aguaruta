<?php

namespace App\Services;

use App\Mail\CuentaCreadaMail;
use App\Models\Company;
use App\Models\SubscriptionPayment;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class CompanyService
{
    public const PLAN_LABELS = [
        'basico' => 'Básico',
        'basico_pro' => 'Básico Pro',
        'premium' => 'Premium',
        'empresarial' => 'Empresarial',
        'vip' => 'VIP',
    ];

    /**
     * Listado paginado con buscador y filtros para el Super Admin.
     */
    public function getFilteredCompanies(array $filters = []): LengthAwarePaginator
    {
        $now = Carbon::now();
        $sevenDaysFromNow = $now->copy()->addDays(7);

        // Desactivar automáticamente empresas vencidas
        Company::whereNotNull('subscription_ends_at')
            ->where('subscription_ends_at', '<', $now)
            ->where('is_active', true)
            ->update(['is_active' => false]);

        $query = Company::with(['users'])->latest();

        // Buscador por nombre, RUC o correo
        if (! empty($filters['search'])) {
            $search = trim($filters['search']);
            $query->where(function ($q) use ($search) {
                $q->where('name', 'like', "%{$search}%")
                    ->orWhere('ruc_number', 'like', "%{$search}%")
                    ->orWhere('email', 'like', "%{$search}%");
            });
        }

        // Filtro por estado
        $status = $filters['status'] ?? 'todas';
        match ($status) {
            'activas' => $query->where('is_active', true),
            'inactivas' => $query->where('is_active', false),
            'vencidas' => $query->whereNotNull('subscription_ends_at')
                ->where('subscription_ends_at', '<', $now),
            'por_vencer' => $query->whereNotNull('subscription_ends_at')
                ->where('subscription_ends_at', '<=', $sevenDaysFromNow),
            default => null,
        };

        // Filtro por plan
        if (! empty($filters['plan']) && $filters['plan'] !== 'todos') {
            $query->where('plan', $filters['plan']);
        }

        return $query->paginate(15)->withQueryString();
    }

    /**
     * MODALIDAD MANUAL (SuperAdmin):
     * Crea la empresa y su administrador con enlace seguro de activación.
     */
    public function createCompany(array $data): Company
    {
        return DB::transaction(function () use ($data) {
            if (isset($data['logo']) && $data['logo'] instanceof UploadedFile) {
                $data['logo'] = $data['logo']->store('logos', 'public');
            }

            $data['is_active'] = true;
            $data['onboarding_step'] = 1;
            $data['onboarding_completed_at'] = null;

            $company = Company::create($data);

            $plainToken = Str::random(64);

            $user = User::create([
                'company_id' => $company->id,
                'name' => 'Admin de '.$company->name,
                'email' => $data['email'],
                'password' => Hash::make(Str::random(40)),
                'role' => 'admin',
                'is_active' => true,
                'password_changed' => false,
                'activation_token' => hash('sha256', $plainToken),
                'activation_expires_at' => now()->addHours(72),
            ]);

            $activationUrl = route('account.activate.show', ['token' => $plainToken]);

            Mail::to($user->email)->send(new CuentaCreadaMail($user, $activationUrl));

            Log::info("Empresa creada por SuperAdmin: {$company->name} (ID: {$company->id}). Enlace de activación enviado.");

            return $company;
        });
    }

    /**
     * MODALIDAD AUTORREGISTRO SAAS (Opción A)
     */
    public function registerSelfServiceCompany(User $user, array $data): Company
    {
        return DB::transaction(function () use ($user, $data) {
            $logoPath = null;
            if (isset($data['logo']) && $data['logo'] instanceof UploadedFile) {
                $logoPath = $data['logo']->store('logos', 'public');
            }

            $trialStartsAt = now();
            $trialEndsAt = now()->addDays(15);

            $company = Company::create([
                'name' => $data['name'],
                'ruc_number' => ! empty($data['ruc_number']) ? $data['ruc_number'] : null,
                'phone' => $data['phone'],
                'whatsapp_number' => $data['whatsapp_number'] ?? $data['phone'],
                'email' => $data['email'] ?? $user->email,
                'address' => $data['address'],
                'city' => $data['city'],
                'logo' => $logoPath,
                'is_active' => true,
                'plan' => 'basico',
                'is_trial' => true,
                'trial_starts_at' => $trialStartsAt,
                'trial_ends_at' => $trialEndsAt,
                'subscription_ends_at' => $trialEndsAt->toDateString(),
                'onboarding_step' => 1,
                'onboarding_completed_at' => null,
            ]);

            $user->forceFill([
                'company_id' => $company->id,
                'role' => 'admin',
                'is_active' => true,
                'password_changed' => true,
            ])->save();

            Log::info("Autorregistro SaaS completado: Empresa {$company->name} (ID: {$company->id}) para usuario {$user->email}");

            return $company;
        });
    }

    /**
     * Actualiza la empresa y reemplaza el logo previo.
     */
    public function updateCompany(Company $company, array $data): Company
    {
        if (isset($data['logo']) && $data['logo'] instanceof UploadedFile) {
            if ($company->logo) {
                Storage::disk('public')->delete($company->logo);
            }
            $data['logo'] = $data['logo']->store('logos', 'public');
        } else {
            unset($data['logo']);
        }

        $company->update($data);

        return $company;
    }

    /**
     * Renueva la suscripción de una empresa, la reactiva y registra el pago en el historial.
     */
    public function renewSubscription(
        Company $company,
        int $days = 30,
        ?float $amount = null,
        string $paymentMethod = 'transferencia',
        ?string $reference = null
    ): Company {
        return DB::transaction(function () use ($company, $days, $amount, $paymentMethod, $reference) {
            $previousEndsAt = $company->subscription_ends_at
                ? Carbon::parse($company->subscription_ends_at)
                : null;

            $baseDate = ($previousEndsAt && $previousEndsAt->isFuture())
                ? $previousEndsAt->copy()
                : Carbon::now();

            $newEndsAt = $baseDate->addDays($days);

            // Si no envían monto manual, tomamos el precio del plan desde config/plans.php
            $planPrice = (float) config("plans.{$company->plan}.price", 0);
            $finalAmount = $amount !== null ? $amount : $planPrice;

            $company->update([
                'subscription_ends_at' => $newEndsAt,
                'is_active' => true,
            ]);

            SubscriptionPayment::create([
                'company_id' => $company->id,
                'renewed_by' => Auth::id(),
                'plan' => $company->plan,
                'amount' => $finalAmount,
                'payment_method' => $paymentMethod,
                'reference' => $reference,
                'days_added' => $days,
                'previous_ends_at' => $previousEndsAt?->toDateString(),
                'new_ends_at' => $newEndsAt->toDateString(),
            ]);

            return $company;
        });
    }

    /**
     * Regenera el token de activación y reenvía el correo de bienvenida al admin.
     */
    public function resendActivationLink(Company $company): array
    {
        $admin = $company->users()->where('role', 'admin')->first();

        if (! $admin) {
            return [
                'ok' => false,
                'message' => 'Esta empresa no tiene un usuario administrador asignado.',
            ];
        }

        if ($admin->password_changed && empty($admin->activation_token)) {
            return [
                'ok' => false,
                'message' => "El administrador ({$admin->email}) ya activó su cuenta.",
            ];
        }

        $plainToken = Str::random(64);

        $admin->update([
            'activation_token' => hash('sha256', $plainToken),
            'activation_expires_at' => now()->addHours(72),
            'is_active' => true,
        ]);

        $activationUrl = route('account.activate.show', ['token' => $plainToken]);

        Mail::to($admin->email)->send(new CuentaCreadaMail($admin, $activationUrl));

        Log::info("Enlace de activación reenviado a {$admin->email} (Empresa ID: {$company->id}).");

        return [
            'ok' => true,
            'message' => "Enlace de activación reenviado a {$admin->email}.",
        ];
    }

    /**
     * Retorna métricas de uso vs. límites del plan y datos de auditoría legal.
     */
    public function getAuditData(Company $company): array
    {
        $admin = $company->users()->where('role', 'admin')->first();
        $planConfig = config("plans.{$company->plan}", []);
        $limits = $planConfig['limits'] ?? $planConfig;

        $employeesCount = $company->users()->where('role', '!=', 'admin')->count();
        $customersCount = method_exists($company, 'customers') ? $company->customers()->count() : 0;
        $routesCount = method_exists($company, 'deliveryRoutes') ? $company->deliveryRoutes()->count() : 0;

        $authMethod = 'Correo y contraseña';
        if ($admin && (! empty($admin->google_id) || ! empty($admin->provider))) {
            $authMethod = 'Google OAuth';
        }

        return [
            'company' => [
                'id' => $company->id,
                'name' => $company->name,
                'ruc_number' => $company->ruc_number,
                'email' => $company->email,
                'plan' => $company->plan,
                'plan_label' => self::PLAN_LABELS[$company->plan] ?? ucfirst($company->plan),
                'is_active' => (bool) $company->is_active,
                'subscription_ends_at' => $company->subscription_ends_at
                    ? Carbon::parse($company->subscription_ends_at)->format('d/m/Y')
                    : 'Ilimitado',
                'onboarding_completed_at' => $company->onboarding_completed_at
                    ? Carbon::parse($company->onboarding_completed_at)->format('d/m/Y H:i')
                    : null,
            ],
            'usage' => [
                'employees' => [
                    'current' => $employeesCount,
                    'limit' => $limits['employees'] ?? $limits['max_employees'] ?? 'Ilimitado',
                ],
                'customers' => [
                    'current' => $customersCount,
                    'limit' => $limits['customers'] ?? $limits['max_customers'] ?? 'Ilimitado',
                ],
                'routes' => [
                    'current' => $routesCount,
                    'limit' => $limits['routes'] ?? $limits['max_routes'] ?? 'Ilimitado',
                ],
            ],
            'admin' => $admin ? [
                'name' => $admin->name,
                'email' => $admin->email,
                'auth_method' => $authMethod,
                'activated' => (bool) $admin->password_changed,
                'accepted_terms' => (bool) $admin->accepted_terms_and_privacy,
                'legal_accepted_at' => $admin->legal_accepted_at
                    ? Carbon::parse($admin->legal_accepted_at)->format('d/m/Y H:i')
                    : 'No registrado',
                'legal_accepted_ip' => $admin->legal_accepted_ip ?? 'No registrada',
            ] : null,
        ];
    }
}
