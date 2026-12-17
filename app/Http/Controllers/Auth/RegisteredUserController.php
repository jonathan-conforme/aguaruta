<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class RegisteredUserController extends Controller
{
    public function create(): Response
    {
        return Inertia::render('Auth/Register');
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'accepted_terms' => ['accepted'],
        ], [
            'email.unique' => 'Este correo electrónico ya está registrado en AquaRutaTech.',
            'accepted_terms.accepted' => 'Debes aceptar los Términos y Condiciones y la Política de Privacidad.',
        ]);

        $user = User::create([
            'company_id' => null,
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'role' => 'admin',
            'is_active' => true,
            'password_changed' => true,
            'accepted_terms_and_privacy' => true,
            'legal_accepted_at' => now(),
            'legal_accepted_ip' => $request->ip(),
        ]);

        event(new Registered($user));

        Auth::login($user);

        OtpVerificationController::sendOtpToUser($user);

        return redirect()->route('verification.otp.notice');
    }
}