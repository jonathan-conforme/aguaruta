<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Services\CustomerService;
use App\Models\CustomerCategory;
use App\Rules\ValidarRucEcuador;
use App\Services\PlanService;
use Illuminate\Validation\Rule;
use App\Models\DeliveryRoute;
use Illuminate\Http\Request;
use App\Models\Customer;
use Inertia\Inertia;

class CustomerController extends Controller
{
    public function __construct(
        protected CustomerService $customerService,
        private PlanService $planService
    ) {}

    public function index(Request $request)
    {
        $search = $request->get('search');

        return Inertia::render('Admin/Customers/Index', [
            'customers' => $this->customerService->getAllCustomers($search),
            'categories' => CustomerCategory::all(),
            'routes' => DeliveryRoute::all(),
            'filters' => request()->only(['search']),
            'stats' => [
            'total' => Customer::count(),

            'with_debt' => Customer::where('bottle_debt', '>', 0)->count(),

            'bottle_debt' => Customer::sum('bottle_debt'),
        ],
        ]);
    }

   public function store(Request $request)
    {
        $companyId = auth()->user()->company_id;
        $company = auth()->user()->company;

        if ($this->planService->hasReachedLimit($company, 'clients', Customer::count())) {
            $limite = $this->planService->getLimit($company, 'clients');
            $mensajeError = $this->planService->getLimitErrorMessage($company->plan, 'clients', $limite);

            return back()->with('error', $mensajeError);
        }

        $validated = $request->validate([
            'customer_category_id' => [
                'required',
                Rule::exists('customer_categories', 'id')->where('company_id', $companyId) // <-- Seguridad Multi-Tenant
            ],
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'latitude' => 'nullable|required_with:longitude|numeric|between:-90,90',
            'longitude' => 'nullable|required_with:latitude|numeric|between:-180,180',
            'bottle_debt' => 'nullable|integer|min:0',
            'delivery_route_id' => [
                'required',
                Rule::exists('delivery_routes', 'id')->where('company_id', $companyId) // <-- Seguridad Multi-Tenant
            ],
            'identification' => [
                'nullable',
                'string',
                'max:20',
                new ValidarRucEcuador,
                Rule::unique('customers', 'identification')->where('company_id', $companyId) // <-- Más limpio
            ],
        ]);

        $this->customerService->createCustomer($validated);

        return back()->with('success', 'El Cliente ha sido registrado correctamente');
    }

    public function update(Request $request, Customer $customer)
    {
        $companyId = auth()->user()->company_id;

        $validated = $request->validate([
            'customer_category_id' => [
                'required',
                Rule::exists('customer_categories', 'id')->where('company_id', $companyId)
            ],
            'name' => 'required|string|max:255',
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:500',
            'latitude' => 'nullable|required_with:longitude|numeric|between:-90,90',
            'longitude' => 'nullable|required_with:latitude|numeric|between:-180,180',
            'bottle_debt' => 'nullable|integer|min:0',
            'delivery_route_id' => [
                'required',
                Rule::exists('delivery_routes', 'id')->where('company_id', $companyId)
            ],
            'identification' => [
                'nullable',
                'string',
                'max:20',
                // Solo al cambiarla: las cédulas registradas en ruta no exigen módulo 10.
                Rule::when($request->input('identification') !== $customer->identification, [new ValidarRucEcuador]),
                Rule::unique('customers', 'identification')
                    ->where('company_id', $companyId)
                    ->ignore($customer->id) // <-- Ignora el cliente actual al actualizar
            ],
        ]);

        $this->customerService->updateCustomer($customer, $validated);

        return back()->with('info', 'El Cliente ha sido actualizado correctamente.');
    }

    public function destroy(Customer $customer)
    {
        $this->customerService->deleteCustomer($customer);
        return back()->with('error', 'El cliente ha sido eliminado correctamente del sistema.');
    }
}
