<?php

namespace Tests\Feature;

use App\Models\{Company, Customer, CustomerCategory, DeliveryRoute, Product, Sale, Shift, Trip, User};
use App\Services\ShiftClosureService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class RepartidorFase1Test extends TestCase
{
    use RefreshDatabase;

    private function scenario(string $status = 'active', bool $withTrip = true, int $units = 1): object
    {
        $company = Company::factory()->create(['is_active' => true, 'subscription_ends_at' => now()->addDays(30)]);
        $user = $this->employee($company);
        $province = DB::table('provinces')->insertGetId(['name' => uniqid()]);
        $canton = DB::table('cantons')->insertGetId(['province_id' => $province, 'name' => 'C']);
        $route = DeliveryRoute::forceCreate(['company_id' => $company->id, 'canton_id' => $canton, 'route_name' => 'R']);
        $product = Product::forceCreate(['company_id' => $company->id, 'name' => 'Botellón', 'price' => 3, 'units_per_package' => $units, 'current_stock' => 100]);
        $category = CustomerCategory::create(['company_id' => $company->id, 'name' => 'General']);
        $shift = Shift::forceCreate(['company_id' => $company->id, 'user_id' => $user->id, 'opened_at' => now(), 'initial_cash' => 0, 'status' => 'open']);
        $trip = null;

        if ($withTrip) {
            $trip = Trip::forceCreate(['company_id' => $company->id, 'shift_id' => $shift->id, 'driver_id' => $user->id, 'seller_id' => $user->id, 'delivery_route_id' => $route->id, 'trip_number' => 1, 'date' => now()->toDateString(), 'status' => $status]);
            $trip->products()->attach($product->id, ['company_id' => $company->id, 'initial_quantity' => 10, 'quantity' => 10]);
        }

        return (object) compact('company', 'user', 'route', 'product', 'category', 'shift', 'trip');
    }

    private function employee(Company $company): User
    {
        return User::factory()->create(['company_id' => $company->id, 'role' => 'empleado', 'is_active' => true]);
    }

    private function register(object $s, array $data = [], ?User $as = null)
    {
        return $this->actingAs($as ?? $s->user)->post(route('repartidor.trips.customers.store', $s->trip), $data + [
            'name' => 'MARÍA MUÑOZ', 'identification' => '0912345678', 'customer_category_id' => $s->category->id,
        ]);
    }

    private function sell(object $s, Customer $customer, ?User $as = null)
    {
        return $this->actingAs($as ?? $s->user)->post(route('repartidor.sales.store'), [
            'trip_id' => $s->trip->id, 'customer_id' => $customer->id, 'payment_method' => 'cash', 'total' => 0.01,
            'products' => [['product_id' => $s->product->id, 'quantity' => 3, 'price' => 0.01]],
        ]);
    }

    public function test_registra_cliente_y_le_vende_con_el_total_del_servidor(): void
    {
        $s = $this->scenario();
        $this->register($s, ['delivery_route_id' => 999, 'bottle_debt' => 50])->assertSessionHasNoErrors();

        $customer = Customer::firstOrFail();
        $this->assertSame('María Muñoz', $customer->name);
        $this->assertSame($s->route->id, $customer->delivery_route_id);
        $this->assertSame($s->user->id, $customer->created_by);
        $this->assertSame($s->trip->id, $customer->registered_trip_id);
        $this->assertSame(0, (int) $customer->bottle_debt);

        $this->sell($s, $customer)->assertSessionHasNoErrors();
        $this->assertEquals(9, Sale::firstOrFail()->total);
    }

    public function test_rechaza_duplicados_formato_y_categoria_ajena(): void
    {
        $s = $this->scenario();
        $this->register($s)->assertSessionHasNoErrors();
        $this->register($s)->assertSessionHasErrors('identification');
        $this->register($s, ['identification' => '123'])->assertSessionHasErrors('identification');

        $other = $this->scenario();
        $this->register($s, ['identification' => null, 'customer_category_id' => $other->category->id])
            ->assertSessionHasErrors('customer_category_id');

        // Otra empresa sí puede usar la misma identificación
        $this->register($other)->assertSessionHasNoErrors();
    }

    public function test_solo_participantes_en_viaje_activo(): void
    {
        $s = $this->scenario();
        $this->register($s, [], $this->employee($s->company))->assertForbidden();
        $this->register($this->scenario('completed'))->assertForbidden();

        $other = $this->scenario();
        $this->register($s, [], $other->user)->assertNotFound();
    }

    public function test_respeta_el_limite_del_plan(): void
    {
        $s = $this->scenario();
        config(['plans.basico.limits.clients' => 1]);
        $this->register($s)->assertSessionHasNoErrors();
        $this->register($s, ['identification' => null])->assertSessionHasErrors('plan');
    }

    public function test_bloquea_ventas_de_no_participantes_y_en_viajes_cerrados(): void
    {
        $s = $this->scenario();
        $this->register($s);
        $intruder = $this->employee($s->company);
        $this->sell($s, Customer::first(), $intruder)->assertForbidden();

        $s->trip->update(['status' => 'completed']);
        $this->sell($s, Customer::first());
        $this->assertSame(0, Sale::count());
    }

    public function test_el_repartidor_crea_su_viaje_y_descuenta_bodega(): void
    {
        $s = $this->scenario(withTrip: false, units: 6);
        $payload = ['delivery_route_id' => $s->route->id, 'products' => [['product_id' => $s->product->id, 'quantity' => 10]]];

        $this->actingAs($s->user)->get(route('repartidor.trips.create'))->assertOk();
        $this->actingAs($s->user)->post(route('repartidor.trips.store'), $payload)->assertSessionHasNoErrors();

        $trip = Trip::firstOrFail();
        $this->assertSame([$s->user->id, $s->user->id, 'pending'], [(int) $trip->driver_id, (int) $trip->seller_id, $trip->status]);
        $this->assertSame(40, (int) $s->product->fresh()->current_stock);

        // No se permite un segundo viaje abierto
        $this->actingAs($s->user)->post(route('repartidor.trips.store'), $payload)->assertSessionHasErrors('products');
        $this->assertSame(1, Trip::count());

        // Al cerrar caja vuelven las unidades, no los paquetes
        $this->actingAs($s->user)->post(route('repartidor.trips.start', $trip));
        app(ShiftClosureService::class)->closeShift($s->shift, 0);
        $this->assertSame(100, (int) $s->product->fresh()->current_stock);
    }

    public function test_no_crea_viaje_sin_stock_ni_con_datos_de_otra_empresa(): void
    {
        $s = $this->scenario(withTrip: false);
        $other = $this->scenario(withTrip: false);

        $this->actingAs($s->user)->post(route('repartidor.trips.store'), [
            'delivery_route_id' => $s->route->id, 'products' => [['product_id' => $s->product->id, 'quantity' => 500]],
        ])->assertSessionHasErrors('products');

        $this->actingAs($s->user)->post(route('repartidor.trips.store'), [
            'delivery_route_id' => $other->route->id, 'products' => [['product_id' => $other->product->id, 'quantity' => 1]],
        ])->assertSessionHasErrors(['delivery_route_id', 'products.0.product_id']);

        $this->assertSame(0, Trip::count());
    }

    public function test_admin_puede_editar_cliente_registrado_sin_modulo_10(): void
    {
        $s = $this->scenario();
        $this->register($s);
        $admin = User::factory()->create(['company_id' => $s->company->id, 'role' => 'admin', 'is_active' => true, 'password_changed' => true]);
        $customer = Customer::first();

        $this->actingAs($admin)->put(route('customers.update', $customer), [
            'name' => 'Otro Nombre', 'identification' => '0912345678',
            'customer_category_id' => $s->category->id, 'delivery_route_id' => $s->route->id,
        ])->assertSessionHasNoErrors();
    }
}
