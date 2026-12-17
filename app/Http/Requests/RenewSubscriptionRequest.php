<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class RenewSubscriptionRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // Ya está protegido por el middleware de super_admin en tus rutas
    }

    public function rules(): array
    {
        return [
            'days'           => ['nullable', 'integer', 'min:1', 'max:365'],
            'amount'         => ['nullable', 'numeric', 'min:0'],
            'payment_method' => ['nullable', 'string', 'in:transferencia,deposito,efectivo,otro'],
            'reference'      => ['nullable', 'string', 'max:100'],
        ];
    }

    public function messages(): array
    {
        return [
            'days.min'          => 'Debes agregar al menos 1 día.',
            'days.max'          => 'No puedes renovar más de 365 días de una sola vez.',
            'amount.numeric'    => 'El monto debe ser un número válido.',
            'amount.min'        => 'El monto no puede ser negativo.',
            'payment_method.in' => 'El método de pago seleccionado no es válido.',
        ];
    }
}
