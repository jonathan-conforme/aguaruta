<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Notifications\SendRegistrationOtpNotification;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\RateLimiter;
use Inertia\Inertia;
use Inertia\Response;

class OtpVerificationController extends Controller
{
    public const OTP_TTL_MINUTES = 5;
    public const RESEND_COOLDOWN_SECONDS = 60;

    public static function sendOtpToUser(User $user): void
    {
        $code = str_pad((string) random_int(0, 999999), 6, '0', STR_PAD_LEFT);

        Cache::put("registration_otp:{$user->id}", [
            'hash' => Hash::make($code),
            'attempts' => 0,
        ], now()->addMinutes(self::OTP_TTL_MINUTES));

        RateLimiter::hit("otp-resend:{$user->id}", self::RESEND_COOLDOWN_SECONDS);

        $user->notify(new SendRegistrationOtpNotification($code));
    }

    public function show(Request $request): Response|RedirectResponse
    {
        $user =$request->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->route('onboarding.company.create');
        }

        $rateKey = "otp-resend:{$user->id}";
        $cooldown = RateLimiter::tooManyAttempts($rateKey, 1)
            ? RateLimiter::availableIn($rateKey)
            : 0;

        return Inertia::render('Auth/VerifyOtp', [
            'email' => $user->email,
            'cooldown' => $cooldown,
            'status' => session('status'),
        ]);
    }

    public function verify(Request $request): RedirectResponse
    {
        $request->validate([
            'code' => ['required', 'digits:6'],
        ], [
            'code.required' => 'Ingresa el código de 6 dígitos.',
            'code.digits' => 'El código debe tener exactamente 6 números.',
        ]);

        $user =$request->user();
        $cacheKey = "registration_otp:{$user->id}";
        $otpData = Cache::get($cacheKey);

        if (!$otpData) {
            return back()->withErrors([
                'code' => 'El código ha expirado. Haz clic en "Reenviar código" para recibir uno nuevo.',
            ]);
        }

        if (!Hash::check($request->code, $otpData['hash'])) {$otpData['attempts']++;

            if ($otpData['attempts'] >= 5) {
                Cache::forget($cacheKey);
                return back()->withErrors([
                    'code' => 'Superaste el límite de 5 intentos. Solicita un nuevo código.',
                ]);
            }

            Cache::put($cacheKey,$otpData, now()->addMinutes(self::OTP_TTL_MINUTES));

            $restantes = 5 -$otpData['attempts'];
            return back()->withErrors([
                'code' => "Código incorrecto. Te quedan {$restantes} intentos.",
            ]);
        }

        $user->forceFill(['email_verified_at' => now()])->save();
        Cache::forget($cacheKey);
        RateLimiter::clear("otp-resend:{$user->id}");

        return redirect()->route('onboarding.company.create')
            ->with('status', 'Correo verificado correctamente. Ahora configura tu distribuidora.');
    }

    public function resend(Request $request): RedirectResponse
    {
        $user =$request->user();

        if ($user->hasVerifiedEmail()) {
            return redirect()->route('onboarding.company.create');
        }

        $rateKey = "otp-resend:{$user->id}";

        if (RateLimiter::tooManyAttempts($rateKey, 1)) {
            $seconds = RateLimiter::availableIn($rateKey);
            return back()->withErrors([
                'code' => "Por seguridad, espera {$seconds} segundos antes de solicitar otro código.",
            ]);
        }

        self::sendOtpToUser($user);

        return back()->with('status', 'Te enviamos un nuevo código de 6 dígitos válido por 5 minutos.');
    }
}
