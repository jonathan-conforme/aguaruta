<?php

namespace App\Http\Middleware;

use App\Services\PurchaseReminderService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    /**
     * The root template that is loaded on the first page visit.
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determine the current asset version.
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @return array<string, mixed>
     */
    public function share(Request $request): array
    {
        $user = $request->user();

        // Cargar relación de empresa únicamente si existe usuario
        if ($user && ! $user->relationLoaded('company')) {
            $user->load('company');
        }

        // Antes de leer las notificaciones, para que el aviso salga en esta misma página
        if ($user?->role === 'empleado' && $request->isMethod('get')) {
            rescue(fn () => app(PurchaseReminderService::class)->remind($user));
        }

        return [
            ...parent::share($request),
            'auth' => [
                'user' => $user ? [
                    'id' => $user->id,
                    'name' => $user->name,
                    'email' => $user->email,
                    'role' => $user->role ?? 'admin',
                    'unread_notifications' => $user->unreadNotifications,
                    'company' => $user->company ? [
                        'id' => $user->company->id,
                        'plan' => $user->company->plan,
                        'name' => $user->company->name,
                        'logo' => $user->company->logo_url,

                    ] : null,
                ] : null,
            ],
            'flash' => [
                'new_customer_id' => fn () => $request->session()->get('new_customer_id'),
                'success' => fn () => $request->session()->get('success'),
                'status' => fn () => $request->session()->get('status'),
                'error' => fn () => $request->session()->get('error'),
                'warning' => fn () => $request->session()->get('warning'),
                'info' => fn () => $request->session()->get('info'),
            ],
        ];
    }
}
