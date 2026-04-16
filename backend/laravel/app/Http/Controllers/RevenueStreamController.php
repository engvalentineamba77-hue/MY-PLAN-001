<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class RevenueStreamController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('revenue_streams')
            ->join('users', 'revenue_streams.created_by', '=', 'users.id')
            ->select('revenue_streams.*', 'users.name as created_by_name')
            ->orderBy('revenue_streams.annual_projection', 'desc')
            ->orderBy('revenue_streams.created_at', 'desc');

        if ($request->source) $query->where('revenue_streams.source', $request->source);
        if ($request->status) $query->where('revenue_streams.status', $request->status);

        $streams = $query->get();

        return response()->json([
            'data' => $streams,
            'meta' => [
                'total'           => $streams->count(),
                'active'          => $streams->where('status', 'active')->count(),
                'revenue_generating' => $streams->where('status', 'revenue_generating')->count(),
                'inactive'        => $streams->where('status', 'inactive')->count(),
                'total_monthly'   => $streams->sum('monthly_projection'),
                'total_annual'    => $streams->sum('annual_projection'),
                'by_source'       => $streams->groupBy('source')->map->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'              => 'required|string|max:255',
            'source'            => 'required|in:ticketing,fbb,venue-rental,merchandise,sponsorship,other',
            'monthly_projection' => 'nullable|numeric|min:0',
            'annual_projection'  => 'nullable|numeric|min:0',
            'status'            => 'in:inactive,active,revenue_generating',
            'description'       => 'nullable|string',
            'owner'             => 'nullable|string',
        ]);

        $id = DB::table('revenue_streams')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('revenue_streams')->find($id), 201);
    }

    public function show(int $id): JsonResponse
    {
        $stream = DB::table('revenue_streams')->find($id);
        if (!$stream) return response()->json(['message' => 'Revenue stream not found'], 404);
        return response()->json($stream);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $stream = DB::table('revenue_streams')->find($id);
        if (!$stream) return response()->json(['message' => 'Revenue stream not found'], 404);

        $validated = $request->validate([
            'name'               => 'sometimes|string|max:255',
            'source'             => 'sometimes|in:ticketing,fbb,venue-rental,merchandise,sponsorship,other',
            'monthly_projection' => 'nullable|numeric|min:0',
            'annual_projection'  => 'nullable|numeric|min:0',
            'status'             => 'sometimes|in:inactive,active,revenue_generating',
            'description'        => 'nullable|string',
            'owner'              => 'nullable|string',
        ]);

        DB::table('revenue_streams')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('revenue_streams')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('revenue_streams')->delete($id);
        return response()->json(null, 204);
    }

    public function summary(): JsonResponse
    {
        $streams = DB::table('revenue_streams')->get();
        
        return response()->json([
            'total_streams'      => $streams->count(),
            'active_streams'     => $streams->where('status', 'active')->count(),
            'revenue_generating' => $streams->where('status', 'revenue_generating')->count(),
            'inactive_streams'   => $streams->where('status', 'inactive')->count(),
            'monthly_projection' => $streams->sum('monthly_projection'),
            'annual_projection'  => $streams->sum('annual_projection'),
            'by_source'          => $streams->groupBy('source')->map->count(),
        ]);
    }
}