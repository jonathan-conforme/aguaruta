<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Customer;
use App\Models\DeliveryRoute;
use App\Services\Admin\AdminDashboardService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    protected $adminDashboardService;

    public function __construct(AdminDashboardService $adminDashboardService)
    {
        $this->adminDashboardService = $adminDashboardService;
    }

    public function index(Request $request): Response
    {
        $user = $request->user();
        $company = $user->company;

        return Inertia::render('Admin/Dashboard', array_merge(
            $this->adminDashboardService->getStats($company->id),
            [
                'showTripGuide' => ! $user->hide_trip_guide,
                'hasRoutes' => DeliveryRoute::where('company_id', $company->id)->exists(),
                'hasCustomers' => Customer::where('company_id', $company->id)->exists(),
            ]
        ));
    }

    public function hideTripGuide(Request $request)
    {
        $request->user()->update([
            'hide_trip_guide' => true,
        ]);

        return back();
    }
}
