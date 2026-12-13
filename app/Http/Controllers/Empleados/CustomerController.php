<?php

namespace App\Http\Controllers\Empleados;

use App\Http\Controllers\Controller;
use App\Http\Requests\Empleado\StoreTripCustomerRequest;
use App\Models\Company;
use App\Models\Customer;
use App\Models\Trip;
use App\Services\CustomerService;
use App\Services\PlanService;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class CustomerController extends Controller
{
    public function __construct(
        private CustomerService $customerService,
        private PlanService $planService
    ) {}

    /**
     * Guarda la ubicación GPS de un cliente ya registrado (p. ej. estando en su puerta).
     */
    public function updateLocation(Request $request, Customer $customer)
    {
        abort_unless($customer->company_id === $request->user()->company_id, 404);

        $customer->update($request->validate([
            'latitude' => 'required|numeric|between:-90,90',
            'longitude' => 'required|numeric|between:-180,180',
        ]));

        return back()->with('success', "Ubicación de {$customer->name} guardada.");
    }

    /**
     * Registra un cliente desde un viaje activo. Queda disponible para vender de inmediato.
     */
    public function store(StoreTripCustomerRequest $request, Trip $trip)
    {
        $data = $request->validated();

        try {
            $customer = DB::transaction(function () use ($data, $trip, $request) {
                // Bloquea la empresa para que dos registros simultáneos no superen el límite del plan.
                $company = Company::whereKey($request->user()->company_id)->lockForUpdate()->firstOrFail();

                if ($this->planService->hasReachedLimit($company, 'clients', Customer::count())) {
                    throw ValidationException::withMessages([
                        'plan' => $this->planService->getLimitErrorMessage(
                            $company->plan,
                            'clients',
                            $this->planService->getLimit($company, 'clients')
                        ),
                    ]);
                }

                // Ruta, autor y viaje salen del servidor, nunca del navegador.
                return $this->customerService->createCustomer(array_merge($data, [
                    'delivery_route_id' => $trip->delivery_route_id,
                    'created_by' => $request->user()->id,
                    'registered_trip_id' => $trip->id,
                ]));
            });
        } catch (UniqueConstraintViolationException) {
            throw ValidationException::withMessages([
                'identification' => 'Ya existe un cliente con esa identificación.',
            ]);
        }

        return back()->with('new_customer_id', $customer->id);
    }
}
