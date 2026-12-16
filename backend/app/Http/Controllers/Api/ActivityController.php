<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreActivityRequest;
use App\Http\Requests\UpdateActivityStatusRequest;
use App\Models\Activity;
use App\Models\User;
use App\Services\ActivityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class ActivityController extends Controller
{
    public function __construct(
        private readonly ActivityService $activityService,
    ) {}

    /**
     * Menampilkan daftar rencana kunjungan sesuai filter beserta ringkasan statistik.
     */
    public function index(Request $request): JsonResponse
    {
        $result = $this->activityService->listForUser(
            user: $request->user(),
            filters: $request->only(['segment', 'status', 'from', 'to', 'search', 'sales', 'sales_id', 'page', 'per_page']),
        );

        return response()->json($result);
    }

    /**
     * Menyimpan rencana kunjungan baru.
     */
    public function store(StoreActivityRequest $request): JsonResponse
    {
        $activity = $this->activityService->create(
            user: $request->user(),
            data: $request->validated(),
        );

        return response()->json([
            'message' => 'Visit plan created.',
            'data' => $activity,
        ], 201);
    }

    /**
     * Memperbarui status atau catatan kunjungan (binding otomatis menggunakan UUID).
     */
    public function update(UpdateActivityStatusRequest $request, Activity $activity): JsonResponse
    {
        $updated = $this->activityService->updateStatus(
            activity: $activity,
            data: $request->validated(),
        );

        return response()->json([
            'message' => 'Visit status updated.',
            'data' => $updated,
        ]);
    }

    /**
     * Menghapus rencana kunjungan secara soft delete (butuh permission activities.delete).
     */
    public function destroy(Request $request, Activity $activity): JsonResponse
    {
        if (! $request->user()?->can('activities.delete')) {
            abort(403, 'You do not have permission to delete visit plans.');
        }

        $this->activityService->delete($activity);

        return response()->json([
            'message' => 'Visit plan deleted.',
        ]);
    }

    /**
     * Mengambil daftar akun dengan role sales untuk pilihan penugasan admin.
     */
    public function salesUsers(): JsonResponse
    {
        $salesUsers = User::role('sales')
            ->select(['id', 'name', 'email'])
            ->orderBy('name')
            ->get();

        return response()->json([
            'data' => $salesUsers,
        ]);
    }
}
