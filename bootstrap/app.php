<?php

use App\Http\Middleware\CheckCompanySubscription;
use App\Http\Middleware\CheckPasswordChanged;
use App\Http\Middleware\EnsureOnboardingCompleted;
use App\Http\Middleware\EnsureOtpVerified;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\RoleMiddleware;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Middleware\AddLinkHeadersForPreloadedAssets;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->redirectTo(
            guests: '/login',
            users: '/dashboard'
        );

        $middleware->web(append: [
            HandleInertiaRequests::class,
            AddLinkHeadersForPreloadedAssets::class,
        ]);

        $middleware->alias([
            'role'                   => RoleMiddleware::class,
            'check.company'          => CheckCompanySubscription::class,
            'check.password.changed' => CheckPasswordChanged::class,
            'onboarding.completed'   => EnsureOnboardingCompleted::class,
            'otp.verified'           => EnsureOtpVerified::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        //
    })->create();