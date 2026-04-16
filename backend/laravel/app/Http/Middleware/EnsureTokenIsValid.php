<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful;

class EnsureTokenIsValid
{
    public function handle(Request $request, Closure $next)
    {
        // For SPA, we need to handle stateful requests
        if ($request->bearerToken()) {
            return $next($request);
        }

        // Check for token in cookie (for web requests)
        if ($request->cookie('auth_token')) {
            $request->headers->set('Authorization', 'Bearer ' . $request->cookie('auth_token'));
            return $next($request);
        }

        return response()->json(['message' => 'Unauthorized'], 401);
    }
}
