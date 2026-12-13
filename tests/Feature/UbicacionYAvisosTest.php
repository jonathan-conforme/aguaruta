<?php

namespace Tests\Feature;

use App\Models\{Company, Customer, CustomerCategory, DeliveryRoute, Product, Sale, SaleDetail, Shift, Trip, User};
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\DB;
use Inertia\Testing\AssertableInertia as Page;
use Tests\TestCase;

class UbicacionYAvisosTest extends TestCase
{
    use RefreshDatabase;

    public function test_guarda_la_ubicacion_solo_de_clientes_de_su_empresa(): void
    {
        $mine = $this->scenario();
        $other = $this->scenario();
        $data = ['latitude' => -2.1709979, 'longitude' => -79.9223592];

        $this->actingAs($mine->user)->patch(route('repartidor.customers.location', $mine->customer), $data)->assertSessionHasNoErrors();
        $this->assertSame(-2.1709979, $mine->customer->fresh()->latitude);

        $this->actingAs($mine->user)->patch(route('repartidor.customers.location', $mine->customer), ['latitude' => 200, 'longitude' => 0])
            ->assertSessionHasErrors('latitude');

        $this->actingAs($mine->user)->patch(route('repartidor.customers.location', $other->customer->id), $data)->assertNotFound();
        $this->assertNull(DB::table('customers')->find($other->customer->id)->latitude);
    }

    public function test_avisa_una_vez_al_dia_al_repartidor_de_la_ruta(): void
    {
        $mine = $this->scenario();
        $other = $this->scenario();

        $visit = fn ($s) => $this->actingAs($s->user)->get(route('repartidor.opportunities.index'))->assertOk();

        // El aviso sale al abrir la app, ya en la primera página
        $visit($mine)->assertInertia(fn (Page $page) => $page->has('auth.user.unread_notifications', 1));
        $visit($mine);
        $this->assertCount(1, $mine->user->notifications()->get());
        $this->assertCount(0, $other->user->notifications()->get());

        $data = $mine->user->notifications()->first()->data;
        $this->assertStringContainsString($mine->customer->name, $data['message']);
        $this->assertStringNotContainsString($other->customer->name, $data['message']);

        $this->travel(1)->days();
        $visit(($mine->fresh)());
        $this->assertCount(2, $mine->user->notifications()->get());
        $this->assertCount(1, $mine->user->unreadNotifications()->get());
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
        $customer = Customer::create(['company_id' => $company->id, 'customer_category_id' => $category->id, 'delivery_route_id' => $route->id, 'name' => 'Ana '.$company->id]);
        $shift = Shift::forceCreate(['company_id' => $company->id, 'user_id' => $user->id, 'opened_at' => now(), 'initial_cash' => 0, 'status' => 'open']);
        $trip = Trip::forceCreate(['company_id' => $company->id, 'shift_id' => $shift->id, 'driver_id' => $user->id, 'seller_id' => $user->id, 'delivery_route_id' => $route->id, 'trip_number' => 1, 'date' => now()->toDateString(), 'status' => 'active']);

        foreach ([21, 14, 7] as $daysAgo) {
            $sale = Sale::forceCreate(['company_id' => $company->id, 'shift_id' => $shift->id, 'trip_id' => $trip->id, 'customer_id' => $customer->id, 'total' => 6, 'created_at' => now()->subDays($daysAgo)]);
            SaleDetail::create(['company_id' => $company->id, 'sale_id' => $sale->id, 'product_id' => $product->id, 'quantity' => 2, 'unit_price' => 3, 'subtotal' => 6]);
        }

        $fresh = fn () => (object) ['user' => $user->fresh(), 'customer' => $customer];

        return (object) compact('user', 'customer', 'fresh');
    }
}
