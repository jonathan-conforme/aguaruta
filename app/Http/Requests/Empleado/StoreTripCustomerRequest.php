<?php

namespace App\Http\Requests\Empleado;

use App\Rules\ValidarRucEcuador;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreTripCustomerRequest extends FormRequest
{
    public function authorize(): bool
    {
        $trip = $this->route('trip');

        return $trip->company_id === $this->user()->company_id
            && $trip->isOperatedBy($this->user())
            && $trip->isActive();
    }

    public function rules(): array
    {
        $companyId = $this->user()->company_id;

        return [
            'name' => 'required|string|max:255',
            'identification' => [
                'bail',
                'nullable',
                'string',
                'regex:/^(\d{10}|\d{13})$/',
                // Cédula (10 dígitos): sin módulo 10. RUC (13 dígitos): validación completa.
                function (string $attribute, mixed $value, \Closure $fail) {
                    if (strlen($value) === 13) {
                        (new ValidarRucEcuador)->validate($attribute, $value, $fail);
                    }
                },
                Rule::unique('customers', 'identification')->where('company_id', $companyId),
            ],
            'phone' => 'nullable|string|max:20',
            'address' => 'nullable|string|max:255',
            'latitude' => 'nullable|required_with:longitude|numeric|between:-90,90',
            'longitude' => 'nullable|required_with:latitude|numeric|between:-180,180',
            'customer_category_id' => [
                'required',
                Rule::exists('customer_categories', 'id')
                    ->where('company_id', $companyId)
                    ->where('is_active', true),
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'name.required' => 'Escribe el nombre del cliente.',
            'identification.regex' => 'La cédula debe tener 10 dígitos y el RUC 13.',
            'identification.unique' => 'Ya existe un cliente con esa identificación.',
            'customer_category_id.required' => 'Elige una categoría de precio.',
        ];
    }

    public function attributes(): array
    {
        return ['identification' => 'RUC'];
    }
}
