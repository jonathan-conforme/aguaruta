<?php

namespace App\Http\Requests\Onboarding;

use App\Rules\ValidarRucEcuador;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreOnboardingEmployeeRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin' && (bool) $this->user()?->company_id;
    }

    public function rules(): array
    {
        $companyId = $this->user()->company_id;
        $createAccount = $this->boolean('create_user_account');

        return [
            'identification' => [
                'required',
                'string',
                'digits:10',
                Rule::unique('employees', 'identification')->where('company_id', $companyId),
                new ValidarRucEcuador,
            ],
            'email' => [
                'nullable',
                'email',
                'max:255',
                Rule::when($createAccount, [
                    Rule::unique('users', 'email')->where('company_id', $companyId),
                ]),
            ],
            'first_name' => ['required', 'string', 'max:255'],
            'last_name' => ['required', 'string', 'max:255'],
            'employee_category_id' => ['required', 'exists:employee_categories,id'],
            'phone' => ['nullable', 'string', 'max:20'],
            'create_user_account' => ['boolean'],
        ];
    }

    public function messages(): array
    {
        return [
            'identification.unique' => 'Ya existe un empleado registrado con esta cédula en tu empresa.',
            'identification.digits' => 'La cédula debe tener exactamente 10 dígitos.',
        ];
    }
}