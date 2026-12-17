<?php

namespace App\Http\Controllers\Empleados;

use App\Http\Controllers\Controller;
use App\Services\Empleados\EmpleadosDashboardService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    protected $empleadosDashboardService;

    public function __construct(EmpleadosDashboardService $empleadosDashboardService)
    {
        $this->empleadosDashboardService = $empleadosDashboardService;
    }

    public function index(Request $request): Response
    {
        $user = $request->user();

        // Obtenemos las estadísticas reales
        $data = $this->empleadosDashboardService->getStats($user->company_id);

        // Renderizamos el componente React pasando los datos limpios + bandera del tour
        return Inertia::render('Empleados/Dashboard', array_merge(
            $data,
            [
                'showTripGuide' => ! $user->hide_trip_guide,
            ]
        ));
    }

    public function hideTripGuide(Request $request): RedirectResponse
    {
        $request->user()->update([
            'hide_trip_guide' => true,
        ]);

        return back();
    }
}