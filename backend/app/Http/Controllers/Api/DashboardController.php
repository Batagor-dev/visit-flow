<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\ActivityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function __construct(
        private readonly ActivityService $activityService,
    ) {}

    /**
     * Menampilkan ringkasan profil user, statistik, dan daftar rencana kunjungan.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();
        $activities = $this->activityService->listForUser($user);

        return response()->json([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'roles' => $user->getRoleNames(),
                'permissions' => $user->getAllPermissions()->pluck('name')->values(),
            ],
            'stats' => $activities['stats'],
            'plans' => $activities['data'],
        ]);
    }
}
