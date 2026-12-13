<?php

namespace App\Services;

use App\Models\DeliveryRoute;
use App\Models\Trip;
use App\Models\User;
use App\Notifications\ClientesPorVisitarNotification;
use Illuminate\Support\Facades\Cache;

/**
 * Avisos internos (campana) de clientes por visitar. No usa cron: se revisan
 * cuando el repartidor abre la app, una vez al día.
 */
class PurchaseReminderService
{
    public function __construct(private PurchaseForecastService $forecast) {}

    public function remind(User $user): void
    {
        // Rutas en las que este repartidor hizo un viaje recientemente
        $routeIds = Trip::where('company_id', $user->company_id)
            ->where(fn ($q) => $q->where('seller_id', $user->id)->orWhere('driver_id', $user->id))
            ->whereDate('date', '>=', now()->subDays(config('reposicion.notify_recent_trip_days')))
            ->distinct()
            ->orderBy('delivery_route_id')
            ->pluck('delivery_route_id')
            ->filter();

        // La clave incluye las rutas: si hoy empieza una nueva, se revisa de nuevo
        $key = "reposicion:{$user->id}:".now()->toDateString().':'.$routeIds->implode('-');

        if ($routeIds->isEmpty() || ! Cache::add($key, true, now()->endOfDay())) {
            return;
        }

        try {
            foreach (DeliveryRoute::where('company_id', $user->company_id)->findMany($routeIds) as $route) {
                $this->remindRoute($user, $route);
            }
        } catch (\Throwable $e) {
            Cache::forget($key); // para reintentar en la siguiente visita
            throw $e;
        }
    }

    private function remindRoute(User $user, DeliveryRoute $route): void
    {
        $customers = $this->forecast->forCompany($user->company_id, $route->id)
            ->filter(fn ($c) => $c['status'] === PurchaseForecastService::DUE
                || ($c['status'] === PurchaseForecastService::SOON
                    && $c['days_until_next'] <= config('reposicion.notify_days_before')));

        if ($customers->isEmpty()) {
            return;
        }

        $previous = $user->notifications()
            ->where('type', ClientesPorVisitarNotification::class)
            ->get()
            ->where('data.route_id', $route->id);

        // Un aviso por ruta al día; los anteriores se cierran para no acumularse
        if ($previous->contains(fn ($n) => $n->created_at->isToday())) {
            return;
        }

        $previous->whereNull('read_at')->each->markAsRead();
        $user->notify(new ClientesPorVisitarNotification($route, $customers->pluck('name')));
    }
}
