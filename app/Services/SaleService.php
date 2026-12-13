<?php

namespace App\Services;

use Illuminate\Validation\ValidationException;
use App\Models\Sale;
use App\Models\SaleDetail;
use App\Models\Trip;
use App\Models\Customer;
use App\Models\Payment;
use Illuminate\Support\Facades\DB;

class SaleService
{
    /**
     * Obtiene los viajes del usuario con contadores de métricas para el POS Móvil
     */
    public function getTripsWithMetrics($user, string $date)
    {
        return Trip::with(['route', 'products'])
            ->withCount('sales')
            ->withSum('sales', 'total')
            ->withCount(['sales as clientes_visitados' => function ($query) {
                $query->select(DB::raw('count(distinct(customer_id))'));
            }])
            ->where('company_id', $user->company_id)
            ->whereDate('date', $date)
            ->where(function($query) use ($user) {
                $query->where('seller_id', $user->id)
                      ->orWhere('driver_id', $user->id);
            })
            ->get();
    }

    /**
     * Procesa una venta generada desde el POS Móvil
     */
    public function createMobileSale(array $data, $shift)
    {
        return DB::transaction(function () use ($data, $shift) {

            if (!$shift) {
                throw new \Exception('No hay turno abierto para este usuario');
            }

            $trip = Trip::with([
                'products',
                'products.customerCategories'
            ])->findOrFail($data['trip_id']);

            $tripProducts = $trip->products->keyBy('id');

            $customer = Customer::select([
                'id',
                'name',
                'customer_category_id',
                'bottle_debt'
            ])->findOrFail($data['customer_id']); // Acotado a la empresa del usuario

            /*
             |--------------------------------------------------------------------------
             | VALIDAR STOCK
             |--------------------------------------------------------------------------
             */
            foreach ($data['products'] as $item) {
                if ($item['quantity'] <= 0) {
                    continue;
                }

                $tripProduct = $tripProducts[$item['product_id']] ?? null;

                if (!$tripProduct) {
                    throw new \Exception('Producto no pertenece al viaje');
                }

                $stockDisponible = $tripProduct->pivot->quantity;

                if ($item['quantity'] > $stockDisponible) {
                    throw ValidationException::withMessages([
                        'products' => "Stock insuficiente para {$tripProduct->name}. Disponible: {$stockDisponible}"
                    ]);
                }
            }

            /*
             |--------------------------------------------------------------------------
             | CÁLCULO DE MONTOS, SALDOS Y ESTADO
             |--------------------------------------------------------------------------
             | Precio y total se calculan aquí; los enviados por el navegador se ignoran.
             */
            $prices = $tripProducts->map(function ($product) use ($customer) {
                $categoryPrice = $product->customerCategories
                    ->firstWhere('id', $customer->customer_category_id);

                return (float) ($categoryPrice?->pivot->price ?? $product->price);
            });

            $total = round(collect($data['products'])->sum(
                fn ($item) => $item['quantity'] > 0 ? $item['quantity'] * $prices[$item['product_id']] : 0
            ), 2);

            $paymentMethod = $data['payment_method']; // 'cash', 'transfer', 'credit'

            if (in_array($paymentMethod, ['cash', 'transfer'])) {
                $paidAmount = $total;
                $initialPaymentMethod = $paymentMethod;
            } else { // credit
                $initialPayment = (float) ($data['initial_payment'] ?? 0);
                $paidAmount = min($total, max(0, $initialPayment));
                $initialPaymentMethod = $data['payment_type'] ?? 'cash'; // Con qué pagó el abono (cash/transfer)
            }

            $balanceAmount = round($total - $paidAmount, 2);

            if ($balanceAmount <= 0) {
                $status = 'paid';
            } elseif ($paidAmount > 0) {
                $status = 'partial';
            } else {
                $status = 'pending';
            }

            /*
             |--------------------------------------------------------------------------
             | CREAR VENTA
             |--------------------------------------------------------------------------
             */
            $companyId = $shift->company_id ?? auth()->user()->company_id;

            $sale = Sale::create([
                'company_id'     => $companyId,
                'trip_id'        => $trip->id,
                'customer_id'    => $customer?->id,
                'shift_id'       => $shift->id,
                'payment_method' => $paymentMethod,
                'total'          => $total,
                'paid_amount'    => $paidAmount,
                'balance_amount' => $balanceAmount,
                'status'         => $status,
            ]);

            /*
             |--------------------------------------------------------------------------
             | REGISTRAR PAGO INICIAL (PARA CUADRE DE CAJA DEL TURNO)
             |--------------------------------------------------------------------------
             */
            if ($paidAmount > 0) {
                Payment::create([
                    'company_id'     => $companyId,
                    'sale_id'        => $sale->id,
                    'customer_id'    => $customer?->id,
                    'shift_id'       => $shift->id, // Se imputa al turno actual del cobrador
                    'amount'         => $paidAmount,
                    'payment_method' => $initialPaymentMethod,
                    'notes'          => $paymentMethod === 'credit' ? 'Abono inicial en venta a crédito' : 'Pago al contado',
                ]);
            }



           /*
 |--------------------------------------------------------------------------
 | DETALLE DE VENTA Y REGISTRO DE MOVIMIENTOS
 |--------------------------------------------------------------------------
 */
$totalSoldBottles = 0;
$totalReturnedBottles = 0;


foreach ($data['products'] as $item) {

    $quantity = (int) ($item['quantity'] ?? 0);
    $returnedForThisProduct = (int) ($item['returned_bottles'] ?? 0);

    // Omitir si no hay venta ni devueltos para este producto
    if ($quantity <= 0 && $returnedForThisProduct <= 0) {
        continue;
    }

    $tripProduct = $tripProducts[$item['product_id']] ?? null;
    if (!$tripProduct) {
        continue;
    }

    $price = $prices[$item['product_id']];

    // 1. Guardar el detalle de la venta asignando los envases devueltos del producto específico
    SaleDetail::create([
        'sale_id'           => $sale->id,
        'product_id'        => $item['product_id'],
        'quantity'          => $quantity,
        'recovered_bottles' => $returnedForThisProduct, // <-- Específico del producto
        'unit_price'        => $price,
        'subtotal'          => $quantity * $price,
    ]);

    // 2. Descontar stock del viaje si hubo venta
    if ($quantity > 0) {
        $trip->products()->updateExistingPivot(
            $item['product_id'],
            [
                'quantity' => $tripProduct->pivot->quantity - $quantity
            ]
        );
    }

    // 3. REGISTRO ÚNICO DE INVENTARIO (Evita duplicados)
    if ($returnedForThisProduct > 0) {
        $tripProduct->increment('empty_stock', $returnedForThisProduct);

        \App\Models\InventoryMovement::create([
            'company_id'   => $companyId,
            'product_id'   => $item['product_id'], // ID del producto exacto (Botellón o Tanque)
            'trip_id'      => $trip->id,
            'sale_id'      => $sale->id,
            'user_id'      => auth()->id(),
            'quantity'     => $returnedForThisProduct,
            'type'         => 'in',
            'description'  => "Cliente: " . ($customer?->name ?? 'Cliente Ocasional') . " | Vendedor: " . auth()->user()->name,
        ]);
    }

    // Acumuladores para el cálculo de deuda del cliente
    if ($tripProduct->requires_return) {
        $totalSoldBottles += $quantity;
        $totalReturnedBottles += $returnedForThisProduct;
    }
}

/*
 |--------------------------------------------------------------------------
 | ACTUALIZAR DEUDA DE ENVASES EN EL CLIENTE
 |--------------------------------------------------------------------------
 */
if ($customer) {
    $difference = $totalSoldBottles - $totalReturnedBottles;

    if ($difference > 0) {
        $customer->increment('bottle_debt', $difference);
    } elseif ($difference < 0) {
        $newDebt = max(0, $customer->bottle_debt - abs($difference));
        $customer->update(['bottle_debt' => $newDebt]);
    }
}
        });
    }
}
