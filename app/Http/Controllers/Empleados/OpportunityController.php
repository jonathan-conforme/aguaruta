<?php

namespace App\Http\Controllers\Empleados;

use App\Http\Controllers\Controller;
use App\Models\DeliveryRoute;
use App\Models\Trip;
use App\Services\PurchaseForecastService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class OpportunityController extends Controller
{
    public function index(Request $request, PurchaseForecastService $forecast)
    {
        $user = $request->user();

        $activeTrip = Trip::where('status', 'active')
            ->where(fn ($q) => $q->where('seller_id', $user->id)->orWhere('driver_id', $user->id))
            ->latest('id')
            ->first(['id', 'delivery_route_id']);

        // Por defecto, la ruta del viaje activo. "todas" quita el filtro.
        $requested = $request->query('route');
        $routeId = match (true) {
            $requested === 'todas' => null,
            is_numeric($requested) => (int) $requested,
            default => $activeTrip?->delivery_route_id,
        };

        return Inertia::render('Empleados/Opportunities/Index', [
            'customers' => $forecast->forCompany($user->company_id, $routeId),
            'routes' => DeliveryRoute::orderBy('route_name')->get(['id', 'route_name']),
            'selectedRoute' => $routeId,
            'activeTripId' => $activeTrip?->id,
        ]);
    }
}
