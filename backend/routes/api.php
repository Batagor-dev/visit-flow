<?php

use App\Http\Controllers\Api\ActivityController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\EntityController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/auth/check', function () {
    return response()->json([
        'authenticated' => auth('sanctum')->check(),
    ]);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        $user = $request->user()->load('roles');

        return response()->json(array_merge(
            $user->toArray(),
            ['permissions' => $user->getAllPermissions()->pluck('name')->values()]
        ));
    });

    Route::get('/dashboard', [DashboardController::class, 'index']);
    Route::get('/entities', [EntityController::class, 'index']);
    Route::get('/sales-users', [ActivityController::class, 'salesUsers']);
    Route::apiResource('activities', ActivityController::class)->only(['index', 'store', 'update', 'destroy']);
});
