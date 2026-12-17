<?php

namespace App\Services;

use App\Models\Company;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Schema;
use App\Models\SubscriptionPayment;

class SuperAdminDashboardService
{
    public const PLAN_LABELS = [
        'basico' => 'Básico',
        'basico_pro' => 'Básico Pro',
        'premium' => 'Premium',
        'empresarial' => 'Empresarial',
        'vip' => 'VIP',
    ];

    public function getDashboardData(): array
    {
        $now = Carbon::now();
        $sevenDaysFromNow = $now->copy()->addDays(7);

        return [
            'kpis' => $this->getKpis($now),
            'expiring_companies' => $this->getExpiringOrExpiredCompanies($sevenDaysFromNow),
            'incomplete_onboarding' => $this->getIncompleteOnboardingCompanies(),
        ];
    }

    protected function getKpis(Carbon $now): array
    {
        $now = Carbon::now();
        $totalCompanies = Company::count();
        $activeCompanies = Company::where('is_active', true)->count();

        $trialCompanies = Company::query()
            ->where('is_active', true)
            ->when(
                Schema::hasColumn('companies', 'is_trial'),
                fn ($q) => $q->where('is_trial', true),
                fn ($q) => $q->where('created_at', '>=', $now->copy()->subDays(14))
                    ->whereNull('onboarding_completed_at')
            )
            ->count();

        $expiredCompanies = Company::whereNotNull('subscription_ends_at')
            ->where('subscription_ends_at', '<', $now)
            ->count();
            
        $collectedThisMonth = SubscriptionPayment::whereMonth('created_at', $now->month)
            ->whereYear('created_at', $now->year)
            ->sum('amount');

        // Leemos los precios directamente desde tu config/plans.php
        $plansConfig = config('plans', []);

        $mrr = Company::where('is_active', true)
            ->where(function ($query) use ($now) {
                $query->whereNull('subscription_ends_at')
                    ->orWhere('subscription_ends_at', '>=', $now);
            })
            ->select('plan')
            ->get()
            ->sum(fn ($company) => (float) ($plansConfig[$company->plan]['price'] ?? 0));

        return [
            'collected_this_month' => round((float) $collectedThisMonth, 2),
            'total_companies' => $totalCompanies,
            'active_companies' => $activeCompanies,
            'trial_companies' => $trialCompanies,
            'expired_companies' => $expiredCompanies,
            'mrr' => round($mrr, 2),
            'total_admins' => User::where('role', 'admin')->count(),
            'total_employees' => User::where('role', 'empleado')->count(),
        ];
    }

    protected function getExpiringOrExpiredCompanies(Carbon $limitDate): Collection
    {
        $now = Carbon::now();

        return Company::query()
            ->whereNotNull('subscription_ends_at')
            ->where('subscription_ends_at', '<=', $limitDate)
            ->orderBy('subscription_ends_at', 'asc')
            ->take(15)
            ->get()
            ->map(function (Company $company) use ($now) {
                $endsAt = Carbon::parse($company->subscription_ends_at);
                $isExpired = $endsAt->isPast();
                $daysDiff = (int) $now->diffInDays($endsAt, false);

                return [
                    'id' => $company->id,
                    'name' => $company->name,
                    'ruc_number' => $company->ruc_number,
                    'plan' => $company->plan,
                    'plan_label' => self::PLAN_LABELS[$company->plan] ?? ucfirst($company->plan),
                    'whatsapp_number' => $company->whatsapp_number,
                    'subscription_ends_at' => $endsAt->format('d/m/Y'),
                    'is_expired' => $isExpired,
                    'days_remaining' => $daysDiff,
                    'whatsapp_url' => $this->buildPaymentReminderWhatsappUrl($company, $endsAt, $isExpired),
                ];
            });
    }

    protected function getIncompleteOnboardingCompanies(): Collection
    {
        return Company::query()
            ->whereNull('onboarding_completed_at')
            ->orderBy('created_at', 'desc')
            ->take(10)
            ->get()
            ->map(function (Company $company) {
                return [
                    'id' => $company->id,
                    'name' => $company->name,
                    'ruc_number' => $company->ruc_number,
                    'plan_label' => self::PLAN_LABELS[$company->plan] ?? ucfirst($company->plan),
                    'whatsapp_number' => $company->whatsapp_number,
                    'created_at' => $company->created_at?->diffForHumans(),
                    'whatsapp_url' => $this->buildOnboardingWhatsappUrl($company),
                ];
            });
    }

    protected function buildPaymentReminderWhatsappUrl(Company $company, Carbon $endsAt, bool $isExpired): ?string
    {
        if (empty($company->whatsapp_number)) {
            return null;
        }

        $phone = $this->cleanPhoneNumber($company->whatsapp_number);
        $planName = self::PLAN_LABELS[$company->plan] ?? ucfirst($company->plan);
        $dateStr = $endsAt->format('d/m/Y');

        $message = $isExpired
            ? "Hola, le saludamos de *AquaRutaTech* 💧. Notamos que la suscripción de *{$company->name}* (Plan {$planName}) venció el *{$dateStr}*. ¿Desea que la renovemos para continuar operando sin interrupciones?"
            : "Hola, le saludamos de *AquaRutaTech* 💧. Le recordamos que la suscripción de *{$company->name}* (Plan {$planName}) está próxima a vencer el *{$dateStr}*. Quedamos atentos para gestionar su renovación.";

        return "https://wa.me/{$phone}?text=" . urlencode($message);
    }

    protected function buildOnboardingWhatsappUrl(Company $company): ?string
    {
        if (empty($company->whatsapp_number)) {
            return null;
        }

        $phone = $this->cleanPhoneNumber($company->whatsapp_number);
        $message = "Hola, le saludamos de *AquaRutaTech* 💧. Vimos que registró su empresa *{$company->name}*, pero aún falta completar la configuración inicial. ¿Le gustaría que le ayudemos en 5 minutos para dejarla lista?";

        return "https://wa.me/{$phone}?text=" . urlencode($message);
    }

    protected function cleanPhoneNumber(string $number): string
    {
        $digits = preg_replace('/\D/', '', $number);
        if (str_starts_with($digits, '0') && strlen($digits) === 10) {
            return '593' . substr($digits, 1);
        }
        return $digits;
    }
}
