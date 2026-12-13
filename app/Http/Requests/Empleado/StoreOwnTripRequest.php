<?php

namespace App\Http\Requests\Empleado;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOwnTripRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // El middleware role:empleado ya restringe la ruta.
    }

    public function rules(): array
    {
        $companyId = $this->user()->company_id;
        $ownActive = fn (string $table) => Rule::exists($table, 'id')
            ->where('company_id', $companyId)
            ->where('is_active', true);

        return [
            'delivery_route_id' => ['required', $ownActive('delivery_routes')],
            'vehicle_plate' => 'nullable|string|max:10',
            'products' => 'required|array|min:1',
            'products.*.product_id' => ['required', 'distinct', $ownActive('products')],
            'products.*.quantity' => 'required|integer|min:1',
        ];
    }

    public function messages(): array
    {
        return [
            'delivery_route_id.required' => 'Elige una ruta.',
            'products.required' => 'Agrega al menos un producto.',
        ];
    }
}
