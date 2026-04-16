<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\DB;

Route::get('/debug', function () {
    return response()->json([
        'database_connection' => DB::connection()->getDatabaseName(),
        'tables' => DB::select("SELECT name FROM sqlite_master WHERE type='table'"),
        'talents_count' => DB::table('talents')->count(),
        'users_count' => DB::table('users')->count(),
    ]);
});

Route::get('/debug-talents', function () {
    try {
        $talents = DB::table('talents')->get();
        return response()->json([
            'success' => true,
            'data' => $talents,
            'count' => $talents->count()
        ]);
    } catch (Exception $e) {
        return response()->json([
            'success' => false,
            'error' => $e->getMessage()
        ]);
    }
});
