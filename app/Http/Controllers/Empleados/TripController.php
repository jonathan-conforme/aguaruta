<?php

namespace App\Http\Controllers\Empleados;

use App\Http\Controllers\Controller;
use App\Http\Requests\Empleado\StoreOwnTripRequest;
use App\Models\DeliveryRoute;
use App\Models\Product;
use App\Models\Trip;
use App\Models\User;
use App\Services\TripService;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class TripController extends Controller
{
    public function __construct(private TripService $tripService) {}

    public function create()
    {
        if ($this->hasOpenTrip()) {
            return redirect()->route('repartidor.trips.index')
                ->with('info', 'Ya tienes un viaje pendiente o activo. Finalízalo antes de crear otro.');
        }

        return Inertia::render('Empleados/Trips/Create', [
            'routes' => DeliveryRoute::where('is_active', true)->orderBy('route_name')->get(['id', 'route_name']),
            'products' => Product::where('is_active', true)->orderBy('name')
                ->get(['id', 'name', 'current_stock', 'units_per_package']),
        ]);
    }

    public function store(StoreOwnTripRequest $request)
    {
        $data = $request->validated();
        $user = $request->user();

        DB::transaction(function () use ($data, $user) {
            // Evita dos viajes por doble toque en el botón.
            User::whereKey($user->id)->lockForUpdate()->first();

            if ($this->hasOpenTrip()) {
                throw ValidationException::withMessages([
                    'products' => 'Ya tienes un viaje pendiente o activo.',
                ]);
            }

            // Bloquea el stock mientras se valida y se descuenta.
            $products = Product::whereIn('id', array_column($data['products'], 'product_id'))
                ->lockForUpdate()->get()->keyBy('id');

            foreach ($data['products'] as $item) {
                $product = $products[$item['product_id']];

                if ($product->current_stock < $item['quantity'] * $product->units_per_package) {
                    throw ValidationException::withMessages([
                        'products' => "Stock insuficiente para {$product->name}. Disponible: {$product->current_stock} unidades.",
                    ]);
                }
            }

            $this->tripService->createTrip(array_merge($data, [
                'driver_id' => $user->id,
                'seller_id' => $user->id,
                'date' => now()->toDateString(),
                'status' => 'pending',
            ]));
        });

        return redirect()->route('repartidor.trips.index')
            ->with('success', 'Viaje creado. Pulsa "Iniciar Ruta" para empezar a vender.');
    }

    private function hasOpenTrip(): bool
    {
        $userId = auth()->id();

        return Trip::whereIn('status', ['pending', 'active'])
            ->where(fn ($q) => $q->where('seller_id', $userId)->orWhere('driver_id', $userId))
            ->exists();
    }
}
