<?php

use App\Http\Controllers\Api\DashboardController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/auth/check', function () {
    return response()->json([
        'authenticated' => auth('sanctum')->check(),
    ]);
});

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/user', function (Request $request) {
        return $request->user()->load('roles');
    });

    Route::get('/dashboard', [DashboardController::class, 'index']);
});
