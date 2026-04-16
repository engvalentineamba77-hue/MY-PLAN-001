<?php

namespace App\Http\Controllers;

use App\Models\Venue;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class VenueController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Venue::where('active', true);

        if ($request->city) {
            $query->where('city', $request->city);
        }

        $venues = $query->orderBy('name')->get();

        return response()->json([
            'data' => $venues,
            'meta' => ['total' => $venues->count()],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'                 => 'required|string|max:255',
            'address'              => 'required|string',
            'city'                 => 'required|in:akwa_ibom,ibadan,lagos,port_harcourt',
            'capacity'             => 'required|integer|min:1',
            'description'          => 'nullable|string',
            'rental_rate_per_hour' => 'nullable|numeric|min:0',
            'facilities'           => 'nullable|array',
            'amenities'            => 'nullable|array',
            'contact_info'         => 'nullable|string',
        ]);

        $venue = Venue::create($validated);
        return response()->json($venue, 201);
    }

    public function show(Venue $venue): JsonResponse
    {
        return response()->json($venue);
    }

    public function update(Request $request, Venue $venue): JsonResponse
    {
        $validated = $request->validate([
            'name'                 => 'sometimes|string|max:255',
            'address'              => 'sometimes|string',
            'city'                 => 'sometimes|in:akwa_ibom,ibadan,lagos,port_harcourt',
            'capacity'             => 'sometimes|integer|min:1',
            'description'          => 'nullable|string',
            'rental_rate_per_hour' => 'nullable|numeric|min:0',
            'active'               => 'boolean',
        ]);

        $venue->update($validated);
        return response()->json($venue);
    }

    public function destroy(Venue $venue): JsonResponse
    {
        $venue->delete();
        return response()->json(null, 204);
    }
}
