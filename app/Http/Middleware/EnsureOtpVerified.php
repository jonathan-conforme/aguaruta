<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOtpVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && !$user->is_superadmin && !$user->hasVerifiedEmail()) {
            if (!$request->routeIs('verification.otp.*', 'logout')) {
                return redirect()->route('verification.otp.notice');
            }
        }

        return $next($request);
    }
}