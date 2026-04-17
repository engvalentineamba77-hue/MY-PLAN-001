<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\StoryController;
use App\Http\Controllers\WhisperController;
use App\Http\Controllers\MosquitoController;
use App\Http\Controllers\Api\MosquitoProxyController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application. These
| routes are loaded by the RouteServiceProvider and all of them will
| be assigned to the "api" middleware group. Make something great!
|
*/

// Authentication Routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Mosquito public health check
Route::get('/mosquito/health', [MosquitoController::class, 'health']);

// Public Stories (no auth required for frontend loading)
Route::get('/stories', [StoryController::class, 'index']);
Route::get('/stories/daily/whisper', [StoryController::class, 'dailyWhisper']);
Route::get('/stories/{story}', [StoryController::class, 'show']);

// Protected Routes
Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);

    // Stories
    Route::post('/stories', [StoryController::class, 'store']);

    // Whisper System
    Route::post('/whisper/log', [WhisperController::class, 'logActivity']);
    Route::get('/whisper/alerts', [WhisperController::class, 'getAlerts']);
    Route::post('/whisper/{whisper}/read', [WhisperController::class, 'markAsRead']);

    // Social
    Route::post('/stories/{story}/like', [StoryController::class, 'like']);
    Route::post('/stories/{story}/comment', [StoryController::class, 'comment']);
    Route::post('/stories/{story}/continue', [StoryController::class, 'continueStory']);
    

    // Mosquito API manager
    Route::post('/mosquito/flow', [MosquitoController::class, 'flow']);

    // Mosquito Proxy Store & Load (Protected by Guardian)
    Route::middleware([\App\Http\Middleware\SecurityGuardian::class])->group(function () {
        Route::get('/mosquito/heartbeat', [MosquitoProxyController::class, 'heartbeat']);
        Route::post('/mosquito/save', [MosquitoProxyController::class, 'savePage']);
        Route::put('/mosquito/update/{id}', [MosquitoProxyController::class, 'updatePage']);
        Route::get('/mosquito/load/{id}', [MosquitoProxyController::class, 'loadPage']);
        Route::get('/mosquito/list', [MosquitoProxyController::class, 'listPages']);
        Route::delete('/mosquito/delete/{id}', [MosquitoProxyController::class, 'destroyPage']);
        Route::post('/mosquito/clone/{id}', [MosquitoProxyController::class, 'clonePage']);
    });
});
