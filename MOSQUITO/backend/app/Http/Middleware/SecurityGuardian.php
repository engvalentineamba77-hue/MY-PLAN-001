<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

/**
 * Security Guardian - Middleware to protect Mosquito API Gateway.
 * This middleware validates requests before they reach protected endpoints.
 */
class SecurityGuardian
{
    /**
     * Handle an incoming request.
     */
    public function handle(Request $request, Closure $next)
    {
        // Allow all authenticated users through
        if ($request->user()) {
            return $next($request);
        }

        // Allow heartbeat without authentication
        if ($request->is('api/mosquito/heartbeat')) {
            return $next($request);
        }

        return response()->json(['error' => 'Unauthorized'], 401);
    }
}