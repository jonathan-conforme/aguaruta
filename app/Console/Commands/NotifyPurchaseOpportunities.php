<?php

namespace App\Console\Commands;

use App\Models\Company;
use App\Models\DeliveryRoute;
use App\Models\Trip;
use App\Models\User;
use App\Notifications\ClientesPorVisitarNotification;
use App\Services\PurchaseForecastService;
use Illuminate\Console\Command;

class NotifyPurchaseOpportunities extends Command
{
    protected $signature = 'reposicion:notificar';

    protected $description = 'Avisa a los repartidores qué clientes podrían necesitar reposición';

    public function handle(PurchaseForecastService $forecast): int
    {
        $sent = 0;

        foreach (Company::where('is_active', true)->pluck('id') as $companyId) {
            $byRoute = $forecast->forCompany($companyId)
                ->filter(fn ($c) => $c['route_id'] && (
                    $c['status'] === PurchaseForecastService::DUE
                    || ($c['status'] === PurchaseForecastService::SOON
                        && $c['days_until_next'] <= config('reposicion.notify_days_before'))
                ))
                ->groupBy('route_id');

            foreach ($byRoute as $routeId => $customers) {
                $route = DeliveryRoute::where('company_id', $companyId)->find($routeId);

                if (! $route) {
                    continue;
                }

                foreach ($this->recipients($companyId, $route->id) as $user) {
                    $previous = $user->notifications()
                        ->where('type', ClientesPorVisitarNotification::class)
                        ->get()
                        ->where('data.route_id', $route->id);

                    // Un aviso por ruta al día; los anteriores se cierran para no acumularse.
                    if ($previous->contains(fn ($n) => $n->created_at->isToday())) {
                        continue;
                    }

                    $previous->whereNull('read_at')->each->markAsRead();
                    $user->notify(new ClientesPorVisitarNotification($route, $customers->pluck('name')));
                    $sent++;
                }
            }
        }

        $this->info("Avisos enviados: {$sent}");

        return self::SUCCESS;
    }

    private function recipients(int $companyId, int $routeId)
    {
        $trips = Trip::where('company_id', $companyId)
            ->where('delivery_route_id', $routeId)
            ->whereDate('date', '>=', now()->subDays(config('reposicion.notify_recent_trip_days')))
            ->get(['seller_id', 'driver_id']);

        return User::where('company_id', $companyId)
            ->where('role', 'empleado')
            ->where('is_active', true)
            ->whereIn('id', $trips->pluck('seller_id')->merge($trips->pluck('driver_id'))->filter()->unique())
            ->get();
    }
}
