<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleAuthController extends Controller
{
    public function redirect(): RedirectResponse
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback(Request $request): RedirectResponse
    {
        try {
            $googleUser = Socialite::driver('google')->user();
        } catch (Throwable $e) {
            Log::warning('Error en autenticación OAuth de Google: ' . $e->getMessage());
            return redirect()->route('login')->with('error', 'No se pudo completar la autenticación con Google. Inténtalo nuevamente.');
        }

        $email = Str::lower((string) $googleUser->getEmail());
        $isEmailVerified = (bool) ($googleUser->user['email_verified'] ?? true);

        if (empty($email) || ! $isEmailVerified) {
            return redirect()->route('login')->with('error', 'Tu cuenta de Google no dispone de un correo electrónico verificado.');
        }

        // 1. Buscar primero por google_id
        $user = User::where('google_id', $googleUser->getId())->first();

        // 2. Si no existe por google_id, buscar por correo electrónico único
        if (! $user) {
            $matches = User::where('email', $email)->get();

            if ($matches->count() > 1) {
                return redirect()->route('login')->with('error', 'Este correo pertenece a varias empresas. Inicia sesión ingresando el RUC de tu distribuidora.');
            }

            $user = $matches->first();

            if ($user) {
                $user->update([
                    'google_id' => $googleUser->getId(),
                    'avatar' => $googleUser->getAvatar(),
                    'email_verified_at' => $user->email_verified_at ?? now(),
                ]);
            }
        }

        // 3. Si es un cliente nuevo, crear su cuenta inicial de administrador (sin contraseña ficticia basada en datos)
        if (! $user) {
            $user = User::create([
                'company_id' => null,
                'name' => $googleUser->getName() ?: Str::before($email, '@'),
                'email' => $email,
                'google_id' => $googleUser->getId(),
                'avatar' => $googleUser->getAvatar(),
                'password' => Hash::make(Str::random(64)),
                'role' => 'admin',
                'is_active' => true,
                'password_changed' => true,
                'email_verified_at' => now(),
                'accepted_terms_and_privacy' => true,
                'legal_accepted_at' => now(),
                'legal_accepted_ip' => $request->ip(),
            ]);
        }

        if (! $user->is_active) {
            return redirect()->route('login')->with('error', 'Tu cuenta se encuentra desactivada. Contacta con soporte.');
        }

        Auth::login($user, true);
        $request->session()->regenerate();

        if (! $user->company_id && $user->role !== 'super_admin') {
            return redirect()->route('onboarding.company.create');
        }

        return redirect()->intended(route('dashboard', absolute: false));
    }
}