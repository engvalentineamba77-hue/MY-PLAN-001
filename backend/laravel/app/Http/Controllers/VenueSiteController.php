<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class VenueSiteController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('venue_sites')
            ->join('users', 'venue_sites.created_by', '=', 'users.id')
            ->select('venue_sites.*', 'users.name as created_by_name')
            ->orderBy('venue_sites.score', 'desc')
            ->orderBy('venue_sites.created_at', 'desc');

        if ($request->city)   $query->where('venue_sites.city', $request->city);
        if ($request->status) $query->where('venue_sites.status', $request->status);

        $sites = $query->get();

        return response()->json([
            'data' => $sites,
            'meta' => [
                'total'       => $sites->count(),
                'identified'  => $sites->where('status', 'identified')->count(),
                'visited'     => $sites->where('status', 'visited')->count(),
                'shortlisted' => $sites->where('status', 'shortlisted')->count(),
                'negotiating' => $sites->where('status', 'negotiating')->count(),
                'acquired'    => $sites->where('status', 'acquired')->count(),
                'by_city'     => $sites->groupBy('city')->map->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'            => 'required|string|max:255',
            'address'         => 'required|string',
            'city'            => 'required|in:akwa_ibom,ibadan,lagos,port_harcourt',
            'status'          => 'in:identified,visited,shortlisted,negotiating,acquired,rejected',
            'estimated_cost'  => 'nullable|numeric|min:0',
            'asking_price'    => 'nullable|numeric|min:0',
            'capacity'        => 'nullable|integer|min:1',
            'description'     => 'nullable|string',
            'pros'            => 'nullable|string',
            'cons'            => 'nullable|string',
            'score'           => 'nullable|integer|min:1|max:10',
            'visit_date'      => 'nullable|date',
            'contact_name'    => 'nullable|string',
            'contact_phone'   => 'nullable|string',
            'notes'           => 'nullable|string',
        ]);

        $id = DB::table('venue_sites')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('venue_sites')->find($id), 201);
    }

    public function show(int $id): JsonResponse
    {
        $site = DB::table('venue_sites')->find($id);
        if (!$site) return response()->json(['message' => 'Site not found'], 404);
        return response()->json($site);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $site = DB::table('venue_sites')->find($id);
        if (!$site) return response()->json(['message' => 'Site not found'], 404);

        $validated = $request->validate([
            'name'           => 'sometimes|string|max:255',
            'address'        => 'sometimes|string',
            'city'           => 'sometimes|in:akwa_ibom,ibadan,lagos,port_harcourt',
            'status'         => 'sometimes|in:identified,visited,shortlisted,negotiating,acquired,rejected',
            'estimated_cost' => 'nullable|numeric|min:0',
            'asking_price'   => 'nullable|numeric|min:0',
            'capacity'       => 'nullable|integer|min:1',
            'description'    => 'nullable|string',
            'pros'           => 'nullable|string',
            'cons'           => 'nullable|string',
            'score'          => 'nullable|integer|min:1|max:10',
            'visit_date'     => 'nullable|date',
            'contact_name'   => 'nullable|string',
            'contact_phone'  => 'nullable|string',
            'notes'          => 'nullable|string',
        ]);

        DB::table('venue_sites')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('venue_sites')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('venue_sites')->delete($id);
        return response()->json(null, 204);
    }
}
