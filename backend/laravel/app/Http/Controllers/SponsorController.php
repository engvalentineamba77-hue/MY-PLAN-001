<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Sponsor;
use Illuminate\Http\JsonResponse;

class SponsorController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Sponsor::query();

        if ($request->sponsorship_level) {
            $query->where('sponsorship_level', $request->sponsorship_level);
        }
        if ($request->has('active')) {
            $query->where('active', (bool) $request->active);
        }
        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('company_name', 'like', '%' . $request->search . '%')
                  ->orWhere('description', 'like', '%' . $request->search . '%');
            });
        }

        $sponsors = $query->orderBy('sponsorship_level')->get();

        return response()->json([
            'data' => $sponsors,
            'meta' => [
                'current_page' => 1,
                'last_page'    => 1,
                'per_page'     => 20,
                'total'        => $sponsors->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'company_name' => 'required|string|max:255',
            'contact_email' => 'required|email',
            'contact_phone' => 'nullable|string',
            'sponsorship_level' => 'required|in:platinum,gold,silver,bronze',
            'logo_url' => 'nullable|url',
            'website' => 'nullable|url',
            'description' => 'nullable|string',
            'sponsorship_amount' => 'nullable|numeric|min:0',
            'contract_start' => 'nullable|date',
            'contract_end' => 'nullable|date|after:contract_start',
            'benefits' => 'nullable|array'
        ]);

        $sponsor = Sponsor::create($validated);
        return response()->json($sponsor, 201);
    }

    public function show(Sponsor $sponsor): JsonResponse
    {
        return response()->json($sponsor);
    }

    public function update(Request $request, Sponsor $sponsor): JsonResponse
    {
        $validated = $request->validate([
            'company_name'      => 'sometimes|string|max:255',
            'contact_email'     => 'sometimes|email',
            'contact_phone'     => 'sometimes|string',
            'sponsorship_level' => 'sometimes|in:platinum,gold,silver,bronze',
            'logo_url'          => 'nullable|url',
            'website'           => 'nullable|url',
            'description'       => 'sometimes|string',
            'sponsorship_amount'=> 'nullable|numeric|min:0',
            'contract_start'    => 'nullable|date',
            'contract_end'      => 'nullable|date|after:contract_start',
            'benefits'          => 'nullable|array',
            'active'            => 'boolean',
        ]);

        $sponsor->update($validated);
        return response()->json($sponsor);
    }

    public function destroy(Sponsor $sponsor): JsonResponse
    {
        $sponsor->delete();
        return response()->json(null, 204);
    }
}
