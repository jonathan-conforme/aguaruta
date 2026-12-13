<?php

namespace Tests\Feature;

use App\Models\{Company, Customer, CustomerCategory, DeliveryRoute, Product, Sale, SaleDetail, Shift, Trip, User};
use App\Services\PurchaseForecastService;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Page;
use Tests\TestCase;

class ClientesHabitualesTest extends TestCase
{
    use RefreshDatabase;

    private function estimate(array $daysAgo): array
    {
        $today = CarbonImmutable::parse('2026-12-13');

        return app(PurchaseForecastService::class)->estimate(
            array_map(fn ($d) => $today->subDays($d)->toDateString(), $daysAgo),
            $today
        );
    }

    public function test_estima_y_clasifica(): void
    {
        $soon = $this->estimate([20, 13, 6]); // cada 7 días, última hace 6
        $this->assertSame(['proximo', 7.0, 1, '2026-12-14'], [$soon['status'], $soon['average_interval'], $soon['days_until_next'], $soon['next_purchase']]);

        $this->assertSame('reposicion', $this->estimate([21, 14, 7])['status']);
        $this->assertSame('reposicion', $this->estimate([23, 16, 9])['status']); // 2 días de margen
        $this->assertSame('vencida', $this->estimate([24, 17, 10])['status']);
        $this->assertSame('al_dia', $this->estimate([15, 8, 1])['status']);
    }

    public function test_historial_insuficiente(): void
    {
        foreach ([[], [5], [12, 5], [5, 5, 5]] as $dates) {
            $result = $this->estimate($dates);
            $this->assertSame('insuficiente', $result['status']);
            $this->assertNull($result['next_purchase']);
        }
    }

    public function test_pantalla_usa_solo_datos_de_la_empresa_y_preselecciona_al_cliente(): void
    {
        $mine = $this->scenario();
        $other = $this->scenario();

        $this->actingAs($mine->user)->get(route('repartidor.opportunities.index'))->assertOk()
            ->assertInertia(fn (Page $page) => $page
                ->component('Empleados/Opportunities/Index', false)
                ->has('customers', 1)
                ->where('customers.0.id', $mine->customer->id)
                ->where('customers.0.purchases', 3) // dos ventas el mismo día cuentan una vez
                ->where('customers.0.history.0.items.0.quantity', 4)
                ->where('activeTripId', $mine->trip->id));

        $url = route('repartidor.sales.create', $mine->trip);
        $this->actingAs($mine->user)->get($url.'?customer='.$mine->customer->id)
            ->assertInertia(fn (Page $page) => $page->where('preselectedCustomerId', $mine->customer->id));
        $this->actingAs($mine->user)->get($url.'?customer='.$other->customer->id)
            ->assertInertia(fn (Page $page) => $page->where('preselectedCustomerId', null));
    }

    private function scenario(): object
    {
        $company = Company::factory()->create(['is_active' => true, 'subscription_ends_at' => now()->addDays(30)]);
        $user = User::factory()->create(['company_id' => $company->id, 'role' => 'empleado', 'is_active' => true]);
        $province = DB::table('provinces')->insertGetId(['name' => uniqid()]);
        $canton = DB::table('cantons')->insertGetId(['province_id' => $province, 'name' => 'C']);
        $route = DeliveryRoute::forceCreate(['company_id' => $company->id, 'canton_id' => $canton, 'route_name' => 'R']);
        $product = Product::forceCreate(['company_id' => $company->id, 'name' => 'Botellón', 'price' => 3, 'current_stock' => 100]);
        $category = CustomerCategory::create(['company_id' => $company->id, 'name' => 'General']);
        $customer = Customer::create(['company_id' => $company->id, 'customer_category_id' => $category->id, 'delivery_route_id' => $route->id, 'name' => 'Ana']);
        $shift = Shift::forceCreate(['company_id' => $company->id, 'user_id' => $user->id, 'opened_at' => now(), 'initial_cash' => 0, 'status' => 'open']);
        $trip = Trip::forceCreate(['company_id' => $company->id, 'shift_id' => $shift->id, 'driver_id' => $user->id, 'seller_id' => $user->id, 'delivery_route_id' => $route->id, 'trip_number' => 1, 'date' => now()->toDateString(), 'status' => 'active']);

        foreach ([20, 13, 6, 6] as $daysAgo) {
            $sale = Sale::forceCreate(['company_id' => $company->id, 'shift_id' => $shift->id, 'trip_id' => $trip->id, 'customer_id' => $customer->id, 'total' => 6, 'created_at' => now()->subDays($daysAgo)]);
            SaleDetail::create(['company_id' => $company->id, 'sale_id' => $sale->id, 'product_id' => $product->id, 'quantity' => 2, 'unit_price' => 3, 'subtotal' => 6]);
        }

        return (object) compact('user', 'customer', 'trip');
    }
}
