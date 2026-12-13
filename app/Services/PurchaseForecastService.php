<?php

namespace App\Services;

use App\Models\Customer;
use Carbon\CarbonImmutable;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;

class PurchaseForecastService
{
    public const DUE = 'reposicion';
    public const SOON = 'proximo';
    public const OVERDUE = 'vencida';
    public const ON_TRACK = 'al_dia';
    public const INSUFFICIENT = 'insuficiente';

    /**
     * Estimación a partir de las fechas de compra. No usa la base de datos.
     * Varias ventas el mismo día cuentan como una sola compra.
     *
     * @param  string[]  $dates  Fechas Y-m-d
     */
    public function estimate(array $dates, ?CarbonImmutable $today = null): array
    {
        $today = ($today ?? CarbonImmutable::today())->startOfDay();
        $days = collect($dates)->unique()->sort()->values()->map(fn ($d) => CarbonImmutable::parse($d)->startOfDay());
        $last = $days->last();

        $result = [
            'status' => self::INSUFFICIENT,
            'purchases' => $days->count(),
            'last_purchase' => $last?->toDateString(),
            'days_since_last' => $last ? (int) round($last->diffInDays($today)) : null,
            'average_interval' => null,
            'next_purchase' => null,
            'days_until_next' => null, // Negativo: la fecha estimada ya pasó
        ];

        if ($days->count() < max(2, config('reposicion.min_purchases'))) {
            return $result;
        }

        $intervals = $days->sliding(2)
            ->map(fn ($pair) => (int) round($pair->first()->diffInDays($pair->last())))
            ->values()
            ->take(-config('reposicion.recent_intervals'));

        $average = $intervals->avg();
        $next = $last->addDays((int) round($average));
        $until = (int) round($today->diffInDays($next, false));
        $grace = max(config('reposicion.grace_min_days'), (int) round($average * config('reposicion.grace_ratio')));

        return array_merge($result, [
            'status' => match (true) {
                $until > config('reposicion.soon_days') => self::ON_TRACK,
                $until > 0 => self::SOON,
                $until >= -$grace => self::DUE,
                default => self::OVERDUE,
            },
            'average_interval' => round($average, 1),
            'next_purchase' => $next->toDateString(),
            'days_until_next' => $until,
        ]);
    }

    /**
     * Clientes de la empresa con su estimación, ordenados para organizar visitas.
     */
    public function forCompany(int $companyId, ?int $routeId = null): Collection
    {
        $customers = Customer::where('company_id', $companyId)
            ->when($routeId, fn ($q) => $q->where('delivery_route_id', $routeId))
            ->with('deliveryRoute:id,route_name')
            ->get();

        $rows = DB::table('sales')
            ->join('sale_details', 'sale_details.sale_id', '=', 'sales.id')
            ->join('products', 'products.id', '=', 'sale_details.product_id')
            ->where('sales.company_id', $companyId)
            ->whereIn('sales.customer_id', $customers->pluck('id'))
            ->where('sale_details.quantity', '>', 0)
            ->where('sales.created_at', '>=', now()->subDays(config('reposicion.history_days'))->startOfDay())
            ->selectRaw('sales.customer_id, DATE(sales.created_at) as day, products.name as product, SUM(sale_details.quantity) as quantity')
            ->groupByRaw('sales.customer_id, DATE(sales.created_at), products.name')
            ->get()
            ->groupBy('customer_id');

        $order = [self::DUE => 0, self::SOON => 1, self::OVERDUE => 2, self::ON_TRACK => 3, self::INSUFFICIENT => 4];

        return $customers->map(function (Customer $customer) use ($rows) {
            $history = ($rows->get($customer->id) ?? collect())
                ->groupBy('day')
                ->sortKeysDesc()
                ->map(fn ($items, $day) => [
                    'date' => $day,
                    'items' => $items->map(fn ($i) => ['product' => $i->product, 'quantity' => (int) $i->quantity])->values(),
                ])
                ->values();

            return [
                'id' => $customer->id,
                'name' => $customer->name,
                'identification' => $customer->identification,
                'phone' => $customer->phone,
                'address' => $customer->address,
                'latitude' => $customer->latitude,
                'longitude' => $customer->longitude,
                'route_id' => $customer->delivery_route_id,
                'route' => $customer->deliveryRoute?->route_name,
                'history' => $history->take(5)->all(),
                ...$this->estimate($history->pluck('date')->all()),
            ];
        })->sortBy([
            fn ($a, $b) => $order[$a['status']] <=> $order[$b['status']],
            // Dentro de cada grupo, primero los más cercanos a su fecha estimada
            fn ($a, $b) => abs($a['days_until_next'] ?? 0) <=> abs($b['days_until_next'] ?? 0),
            fn ($a, $b) => strcasecmp($a['name'], $b['name']),
        ])->values();
    }
}
