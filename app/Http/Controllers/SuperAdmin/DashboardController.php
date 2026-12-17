<?php

namespace App\Http\Controllers\SuperAdmin;

use App\Http\Controllers\Controller;
use App\Services\SuperAdminDashboardService;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function __construct(
        protected SuperAdminDashboardService $dashboardService
    ) {}

    /**
     * Muestra el panel principal con las métricas globales del SaaS.
     */
    public function index(): Response
    {
        return Inertia::render(
            'SuperAdmin/Dashboard',
            $this->dashboardService->getDashboardData()
        );
    }
    
}
