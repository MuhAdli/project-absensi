<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ApiController;

// ===== PUBLIC =====
Route::post('/login',            [ApiController::class, 'login']);

// ===== KELAS =====
Route::post('/generate-code',    [ApiController::class, 'generateCode']);
Route::post('/kelas-konfirmasi', [ApiController::class, 'kelasKonfirmasi']);
Route::get('/get-status',        [ApiController::class, 'getStatus']);

// ===== GURU =====
Route::post('/guru-verifikasi',  [ApiController::class, 'guruVerifikasi']);

// ===== SHARED =====
Route::get('/history',           [ApiController::class, 'getHistory']);

// ===== ADMIN =====
Route::prefix('admin')->group(function () {
    Route::get('/dashboard',     [ApiController::class, 'adminDashboard']);
    Route::get('/users',         [ApiController::class, 'adminGetUsers']);
    Route::post('/users',        [ApiController::class, 'adminCreateUser']);
    Route::put('/users/{id}',    [ApiController::class, 'adminUpdateUser']);
    Route::delete('/users/{id}', [ApiController::class, 'adminDeleteUser']);
});