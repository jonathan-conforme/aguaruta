<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureOnboardingCompleted
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if (! $user || $user->role === 'super_admin' || $user->role === 'empleado') {
            return $next($request);
        }

        // Administrador sin empresa creada -> Paso 2 del registro
        if (! $user->company_id) {
            if (! $request->routeIs('onboarding.company.*', 'logout')) {
                return redirect()->route('onboarding.company.create');
            }
            return $next($request);
        }

        // Administrador con empresa pero onboarding pendiente -> Asistente guiado
        if ($user->company && ! $user->company->hasCompletedOnboarding()) {
            if (! $request->routeIs('onboarding.*', 'logout', 'subscription.expired')) {
                return redirect()->route('onboarding.index');
            }
        }

        return $next($request);
    }
}