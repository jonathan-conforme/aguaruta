<?php

namespace App\Http\Requests\Auth;

use App\Models\Company;
use App\Models\User;
use Illuminate\Auth\Events\Lockout;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class LoginRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    public function rules(): array
    {
        return [
            'login_mode'  => ['nullable', 'in:admin,empleado'],
            'company_ruc' => ['nullable', 'string'],
            'email'       => ['required', 'string'],
            'password'    => ['required', 'string'],
        ];
    }

    public function authenticate(): void
    {
        $this->ensureIsNotRateLimited();

        $mode       = $this->input('login_mode', 'admin');
        $companyRuc = trim((string) $this->input('company_ruc'));
        $identifier = trim((string) $this->input('email'));
        $password   = (string) $this->input('password');

        // =====================================================================
        // MODO REPARTIDOR / EMPLEADO (Requiere RUC de Empresa + Cédula/Correo)
        // =====================================================================
        if ($mode === 'empleado' || $companyRuc !== '') {
            if ($companyRuc === '') {
                throw ValidationException::withMessages([
                    'company_ruc' => 'Ingresa el RUC de tu distribuidora para continuar.',
                ]);
            }

            $company = Company::where('ruc_number', $companyRuc)->first();

            if (! $company) {
                RateLimiter::hit($this->throttleKey());
                throw ValidationException::withMessages([
                    'company_ruc' => 'El RUC ingresado no corresponde a ninguna empresa registrada.',
                ]);
            }

            // Busca solo empleados pertenecientes a esa empresa específica
            $user = User::where('company_id', $company->id)
                ->where('role', 'empleado')
                ->where('email', Str::lower($identifier))
                ->first();

            if (! $user || ! Hash::check($password, $user->password)) {
                RateLimiter::hit($this->throttleKey());
                throw ValidationException::withMessages([
                    'email' => 'La cédula/correo o la contraseña no coinciden en esta empresa.',
                ]);
            }

            if (! $user->is_active) {
                throw ValidationException::withMessages([
                    'email' => 'Tu cuenta de repartidor está desactivada. Contacta a tu administrador.',
                ]);
            }

            Auth::login($user, $this->boolean('remember'));
            RateLimiter::clear($this->throttleKey());
            return;
        }

        // =====================================================================
        // MODO ADMINISTRADOR (Solo Correo Electrónico y roles admin/super_admin)
        // =====================================================================
        if (! filter_var($identifier, FILTER_VALIDATE_EMAIL)) {
            throw ValidationException::withMessages([
                'email' => 'Ingresa un correo electrónico válido. Si eres repartidor, cambia a la pestaña "Repartidor / Empleado".',
            ]);
        }

        $candidates = User::where('email', Str::lower($identifier))
            ->whereIn('role', ['admin', 'super_admin'])
            ->get();

        if ($candidates->isEmpty()) {
            // Verifica si existe como empleado para darle un mensaje claro sin dejarlo entrar aquí
            $isEmployee = User::where('email', Str::lower($identifier))
                ->where('role', 'empleado')
                ->exists();

            RateLimiter::hit($this->throttleKey());

            throw ValidationException::withMessages([
                'email' => $isEmployee
                    ? 'Esta cuenta pertenece a un repartidor. Ingresa desde la pestaña "Repartidor / Empleado" con el RUC de tu empresa.'
                    : 'Las credenciales ingresadas no son correctas.',
            ]);
        }

        if ($candidates->count() > 1) {
            throw ValidationException::withMessages([
                'company_ruc' => 'Tu usuario está asociado a más de una empresa. Ingresa el RUC de la distribuidora.',
            ]);
        }

        $user = $candidates->first();

        if (! Hash::check($password, $user->password)) {
            RateLimiter::hit($this->throttleKey());
            throw ValidationException::withMessages([
                'email' => 'Las credenciales ingresadas no son correctas.',
            ]);
        }

        if (! $user->is_active) {
            throw ValidationException::withMessages([
                'email' => 'Tu cuenta se encuentra desactivada. Contacta con soporte.',
            ]);
        }

        Auth::login($user, $this->boolean('remember'));
        RateLimiter::clear($this->throttleKey());
    }

    public function ensureIsNotRateLimited(): void
    {
        if (! RateLimiter::tooManyAttempts($this->throttleKey(), 5)) {
            return;
        }

        event(new Lockout($this));
        $seconds = RateLimiter::availableIn($this->throttleKey());

        throw ValidationException::withMessages([
            'email' => trans('auth.throttle', [
                'seconds' => $seconds,
                'minutes' => ceil($seconds / 60),
            ]),
        ]);
    }

    public function throttleKey(): string
    {
        return Str::transliterate(Str::lower($this->string('email')) . '|' . $this->ip());
    }
}