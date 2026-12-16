<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\EntityService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class EntityController extends Controller
{
    public function __construct(
        private readonly EntityService $entityService,
    ) {}

    /**
     * Mengambil daftar pilihan entitas dari master data atau fallback riwayat.
     */
    public function index(Request $request): JsonResponse
    {
        $result = $this->entityService->search(
            segment: $request->query('segment'),
            search: $request->query('search'),
        );

        return response()->json($result);
    }
}
