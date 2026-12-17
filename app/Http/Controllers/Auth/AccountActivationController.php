<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Inertia\Inertia;
use Inertia\Response;

class AccountActivationController extends Controller
{
    public function show(string $token): Response|RedirectResponse
    {
        $hashedToken = hash('sha256', $token);

        $user = User::with('company')
            ->where('activation_token', $hashedToken)
            ->where('activation_expires_at', '>', now())
            ->first();

        if (! $user) {
            return redirect()->route('login')->with('error', 'El enlace de activación es inválido o ha expirado. Solicita uno nuevo.');
        }

        return Inertia::render('Auth/ActivateAccount', [
            'token' => $token,
            'email' => $user->email,
            'companyName' => $user->company?->name,
        ]);
    }

    public function store(Request $request): RedirectResponse
    {
        $request->validate([
            'token' => ['required', 'string'],
            'name' => ['required', 'string', 'max:255'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            'accepted_terms' => ['accepted'],
        ]);

        $hashedToken = hash('sha256', $request->token);

        $user = User::where('activation_token', $hashedToken)
            ->where('activation_expires_at', '>', now())
            ->first();

        if (! $user) {
            return back()->withErrors(['token' => 'El enlace de activación ha expirado.']);
        }

        $user->forceFill([
            'name' => $request->name,
            'password' => Hash::make($request->password),
            'password_changed' => true,
            'email_verified_at' => now(),
            'accepted_terms_and_privacy' => true,
            'legal_accepted_at' => now(),
            'legal_accepted_ip' => $request->ip(),
            'activation_token' => null,
            'activation_expires_at' => null,
        ])->save();

        Auth::login($user);
        $request->session()->regenerate();

        return redirect()->route('onboarding.index');
    }
}