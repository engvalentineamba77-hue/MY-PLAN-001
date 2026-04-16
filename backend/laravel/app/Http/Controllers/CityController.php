<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class CityController extends Controller
{
    private array $cities = [
        'akwa_ibom' => [
            'id' => 'akwa_ibom',
            'name' => 'Akwa Ibom (Calabar)',
            'population' => 3920000,
            'feasibility_score' => 78,
            'advantages' => [
                'Strong tourism industry',
                'Government support for entertainment',
                'Growing hospitality sector',
                'Coastal location appeal',
                'Annual Calabar Carnival draws millions',
            ],
            'challenges' => [
                'Limited existing large venues',
                'Transportation infrastructure gaps',
                'Market education needed',
            ],
            'estimated_setup_cost' => 45000000,
            'projected_monthly_revenue' => 8500000,
            'target_capacity' => 500,
            'strategy' => 'Partner with tourism board, focus on cultural events, leverage holiday seasons',
            'status' => 'primary',
        ],
        'ibadan' => [
            'id' => 'ibadan',
            'name' => 'Ibadan',
            'population' => 3600000,
            'feasibility_score' => 72,
            'advantages' => [
                'Large youth and student population',
                'Multiple universities nearby',
                'Cultural heritage and arts scene',
                'Lower operating costs vs Lagos',
                'Growing middle class',
            ],
            'challenges' => [
                'Competition from Lagos proximity',
                'Limited corporate event market',
                'Infrastructure gaps in some areas',
            ],
            'estimated_setup_cost' => 38000000,
            'projected_monthly_revenue' => 6500000,
            'target_capacity' => 750,
            'strategy' => 'Target student market, cultural programming, affordable pricing, community partnerships',
            'status' => 'primary',
        ],
    ];

    public function index(): JsonResponse
    {
        return response()->json([
            'data' => array_values($this->cities),
            'meta' => ['total' => count($this->cities)],
        ]);
    }

    public function show(string $id): JsonResponse
    {
        if (!isset($this->cities[$id])) {
            return response()->json(['message' => 'City not found'], 404);
        }

        return response()->json($this->cities[$id]);
    }
}
