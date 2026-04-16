<?php

use App\Http\Controllers\AdvisoryBoardController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CareerController;
use App\Http\Controllers\CityController;
use App\Http\Controllers\DocumentController;
use App\Http\Controllers\EventController;
use App\Http\Controllers\FinanceController;
use App\Http\Controllers\FinancingController;
use App\Http\Controllers\GovernanceController;
use App\Http\Controllers\HabitController;
use App\Http\Controllers\LifeGoalController;
use App\Http\Controllers\LogController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\PartnerController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\PhaseController;
use App\Http\Controllers\RenovationController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\RevenueStreamController;
use App\Http\Controllers\SponsorController;
use App\Http\Controllers\TalentController;
use App\Http\Controllers\TaskController;
use App\Http\Controllers\TermSheetController;
use App\Http\Controllers\TicketController;
use App\Http\Controllers\TradingJournalController;
use App\Http\Controllers\VenueController;
use App\Http\Controllers\VenueSiteController;
use Illuminate\Support\Facades\Route;

Route::prefix('v1')->group(function () {

    Route::get('/test', fn() => response()->json(['message' => 'API is working!', 'status' => 'success']));

    // System
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/system/stats', [LogController::class, 'stats']);
        Route::get('/system/logs', [LogController::class, 'index']);
        Route::delete('/system/logs', [LogController::class, 'clear']);
    });

    // Auth
    Route::post('/auth/register', [AuthController::class, 'register']);
    Route::post('/auth/login', [AuthController::class, 'login']);
    Route::post('/auth/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/auth/reset-password', [AuthController::class, 'resetPassword']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/auth/logout', [AuthController::class, 'logout']);
        Route::get('/users/me', [AuthController::class, 'me']);
    });

    // Talents
    Route::get('/talents', [TalentController::class, 'index']);
    Route::get('/talents/{talent}', [TalentController::class, 'show']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/talents', [TalentController::class, 'store']);
        Route::put('/talents/{talent}', [TalentController::class, 'update']);
        Route::delete('/talents/{talent}', [TalentController::class, 'destroy']);
    });

    // Events
    Route::get('/events', [EventController::class, 'index']);
    Route::get('/events/{event}', [EventController::class, 'show']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/events', [EventController::class, 'store']);
        Route::put('/events/{event}', [EventController::class, 'update']);
        Route::delete('/events/{event}', [EventController::class, 'destroy']);
        Route::get('/events/{id}/tickets', [TicketController::class, 'index']);
        Route::post('/events/{id}/tickets', [TicketController::class, 'store']);
    });

    // Tickets
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/tickets/{id}', [TicketController::class, 'show']);
        Route::put('/tickets/{id}/check-in', [TicketController::class, 'checkIn']);
    });

    // Sponsors
    Route::get('/sponsors', [SponsorController::class, 'index']);
    Route::get('/sponsors/{sponsor}', [SponsorController::class, 'show']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/sponsors', [SponsorController::class, 'store']);
        Route::put('/sponsors/{sponsor}', [SponsorController::class, 'update']);
        Route::delete('/sponsors/{sponsor}', [SponsorController::class, 'destroy']);
    });

    // Phases
    Route::get('/phases', [PhaseController::class, 'index']);
    Route::get('/phases/{phase}', [PhaseController::class, 'show']);
    Route::get('/phases/{phase}/deliverables', [PhaseController::class, 'getDeliverables']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/phases/{phase}/progress', [PhaseController::class, 'updateProgress']);
    });

    // Finance
    Route::get('/finance/summary', [FinanceController::class, 'summary']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::put('/finance/summary', [FinanceController::class, 'update']);
    });

    // Documents, Cities, Venues
    Route::get('/documents', [DocumentController::class, 'index']);
    Route::get('/cities', [CityController::class, 'index']);
    Route::get('/cities/{id}', [CityController::class, 'show']);
    Route::get('/venues', [VenueController::class, 'index']);
    Route::get('/venues/{venue}', [VenueController::class, 'show']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/venues', [VenueController::class, 'store']);
        Route::put('/venues/{venue}', [VenueController::class, 'update']);
        Route::delete('/venues/{venue}', [VenueController::class, 'destroy']);
    });

    // ── Phase 2 ───────────────────────────────────────────────────────────────
    Route::get('/reviews', [ReviewController::class, 'index']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/reviews', [ReviewController::class, 'store']);
        Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);
        // Messages
        Route::get('/messages/conversations', [MessageController::class, 'conversations']);
        Route::get('/messages/unread',        [MessageController::class, 'unreadCount']);
        Route::get('/messages/{userId}',      [MessageController::class, 'thread']);
        Route::post('/messages',              [MessageController::class, 'send']);
        // Admin
        Route::get('/admin/overview',              [AdminController::class, 'overview']);
        Route::get('/admin/users',                 [AdminController::class, 'users']);
        Route::put('/admin/users/{id}/toggle',     [AdminController::class, 'toggleUser']);
        Route::put('/admin/talents/{id}/verify',   [AdminController::class, 'verifyTalent']);
        Route::put('/admin/reviews/{id}/moderate', [AdminController::class, 'moderateReview']);
        Route::get('/admin/revenue',               [AdminController::class, 'revenueReport']);
        // Partners
        Route::get('/partners',                [PartnerController::class, 'index']);
        Route::post('/partners',               [PartnerController::class, 'store']);
        Route::get('/partners/{id}',           [PartnerController::class, 'show']);
        Route::put('/partners/{id}',           [PartnerController::class, 'update']);
        Route::delete('/partners/{id}',        [PartnerController::class, 'destroy']);
        Route::post('/partners/{id}/loi/send', [PartnerController::class, 'sendLOI']);
        Route::post('/partners/{id}/loi/sign', [PartnerController::class, 'signLOI']);
        // Advisory Board
        Route::get('/advisory-board',        [AdvisoryBoardController::class, 'index']);
        Route::post('/advisory-board',       [AdvisoryBoardController::class, 'store']);
        Route::put('/advisory-board/{id}',   [AdvisoryBoardController::class, 'update']);
        Route::delete('/advisory-board/{id}',[AdvisoryBoardController::class, 'destroy']);
    });

    // Payments (Paystack)
    Route::get('/payments/callback', [PaymentController::class, 'callback']);
    Route::middleware('auth:sanctum')->group(function () {
        Route::post('/payments/initiate/{eventId}', [PaymentController::class, 'initiate']);
        Route::post('/payments/verify',             [PaymentController::class, 'verify']);
        Route::get('/payments/my-tickets',          [PaymentController::class, 'myTickets']);
    });

    // ── Phase 3 ───────────────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/venue-sites',         [VenueSiteController::class, 'index']);
        Route::post('/venue-sites',        [VenueSiteController::class, 'store']);
        Route::get('/venue-sites/{id}',    [VenueSiteController::class, 'show']);
        Route::put('/venue-sites/{id}',    [VenueSiteController::class, 'update']);
        Route::delete('/venue-sites/{id}', [VenueSiteController::class, 'destroy']);
        Route::get('/financing',         [FinancingController::class, 'index']);
        Route::post('/financing',        [FinancingController::class, 'store']);
        Route::put('/financing/{id}',    [FinancingController::class, 'update']);
        Route::delete('/financing/{id}', [FinancingController::class, 'destroy']);
        Route::get('/phase3/summary',    [FinancingController::class, 'phase3Summary']);
    });

    // ── Phase 4 ───────────────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/term-sheets',         [TermSheetController::class, 'index']);
        Route::post('/term-sheets',        [TermSheetController::class, 'store']);
        Route::put('/term-sheets/{id}',    [TermSheetController::class, 'update']);
        Route::delete('/term-sheets/{id}', [TermSheetController::class, 'destroy']);
        Route::get('/renovation',         [RenovationController::class, 'index']);
        Route::post('/renovation',        [RenovationController::class, 'store']);
        Route::put('/renovation/{id}',    [RenovationController::class, 'update']);
        Route::delete('/renovation/{id}', [RenovationController::class, 'destroy']);
        Route::get('/phase4/summary',     [RenovationController::class, 'phase4Summary']);
    });

    // ── Phase 5 ───────────────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/governance',         [GovernanceController::class, 'index']);
        Route::post('/governance',        [GovernanceController::class, 'store']);
        Route::put('/governance/{id}',    [GovernanceController::class, 'update']);
        Route::delete('/governance/{id}', [GovernanceController::class, 'destroy']);
        Route::get('/phase5/summary',     [GovernanceController::class, 'phase5Summary']);
        
        // Revenue Streams
        Route::get('/revenue-streams',         [RevenueStreamController::class, 'index']);
        Route::post('/revenue-streams',        [RevenueStreamController::class, 'store']);
        Route::get('/revenue-streams/summary', [RevenueStreamController::class, 'summary']);
        Route::get('/revenue-streams/{id}',    [RevenueStreamController::class, 'show']);
        Route::put('/revenue-streams/{id}',    [RevenueStreamController::class, 'update']);
        Route::delete('/revenue-streams/{id}', [RevenueStreamController::class, 'destroy']);
    });

    // ── Life OS — Tasks ───────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/tasks',              [TaskController::class, 'index']);
        Route::post('/tasks',             [TaskController::class, 'store']);
        Route::put('/tasks/{id}',         [TaskController::class, 'update']);
        Route::delete('/tasks/{id}',      [TaskController::class, 'destroy']);
        Route::get('/tasks/today',        [TaskController::class, 'todaySummary']);
    });

    // ── Life OS — Habits ──────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/habits',                    [HabitController::class, 'index']);
        Route::post('/habits',                   [HabitController::class, 'store']);
        Route::put('/habits/{id}',               [HabitController::class, 'update']);
        Route::delete('/habits/{id}',            [HabitController::class, 'destroy']);
        Route::post('/habits/{id}/toggle',       [HabitController::class, 'toggle']);
        Route::get('/habits/{id}/history',       [HabitController::class, 'history']);
    });

    // ── Life OS — Goals ───────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/life-goals',         [LifeGoalController::class, 'index']);
        Route::post('/life-goals',        [LifeGoalController::class, 'store']);
        Route::put('/life-goals/{id}',    [LifeGoalController::class, 'update']);
        Route::delete('/life-goals/{id}', [LifeGoalController::class, 'destroy']);
    });

    // ── Trading Journal ───────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/trading',              [TradingJournalController::class, 'index']);
        Route::post('/trading',             [TradingJournalController::class, 'store']);
        Route::put('/trading/{id}',         [TradingJournalController::class, 'update']);
        Route::delete('/trading/{id}',      [TradingJournalController::class, 'destroy']);
        Route::post('/trading/risk-calc',   [TradingJournalController::class, 'riskCalc']);
    });

    // ── Career Tracker ────────────────────────────────────────────────────────
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/career',              [CareerController::class, 'index']);
        Route::post('/career',             [CareerController::class, 'store']);
        Route::put('/career/{id}',         [CareerController::class, 'update']);
        Route::delete('/career/{id}',      [CareerController::class, 'destroy']);
    });
});
