<?php

namespace App\Http\Requests\Onboarding;

use App\Rules\ValidarRucEcuador;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class SaveOnboardingStepRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()?->role === 'admin' && (bool) $this->user()?->company_id;
    }

    public function rules(): array
    {
        $step = (int) $this->route('step');
        $company = $this->user()->company;

        return match ($step) {
            2 => [
                'ruc_number' => [
                    'nullable',
                    'string',
                    'size:13',
                    Rule::unique('companies', 'ruc_number')->ignore($company->id),
                    new ValidarRucEcuador,
                ],
                'address' => ['required', 'string', 'max:255'],
                'city' => ['required', 'string', 'max:120'],
                'phone' => ['required', 'string', 'max:20'],
                'whatsapp_number' => ['nullable', 'string', 'max:20'],
                'logo' => ['nullable', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
            ],
            3 => [
                'sri_accounting_obliged' => ['boolean'],
                'sri_rimpe_type' => ['nullable', 'string', 'max:100'],
                'default_categories' => ['nullable', 'array'],
                'default_categories.*' => ['string', 'max:100'],
            ],
            default => [],
        };
    }
}