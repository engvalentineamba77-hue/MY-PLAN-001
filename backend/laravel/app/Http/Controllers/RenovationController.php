<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class RenovationController extends Controller
{
    public function index(): JsonResponse
    {
        $milestones = DB::table('renovation_milestones')
            ->leftJoin('venue_sites', 'renovation_milestones.venue_site_id', '=', 'venue_sites.id')
            ->select('renovation_milestones.*', 'venue_sites.name as site_name')
            ->orderBy('renovation_milestones.order')
            ->orderBy('renovation_milestones.planned_start')
            ->get();

        $totalCost   = $milestones->sum('estimated_cost');
        $actualCost  = $milestones->sum('actual_cost');
        $completed   = $milestones->where('status', 'completed')->count();

        return response()->json([
            'data' => $milestones,
            'meta' => [
                'total'          => $milestones->count(),
                'completed'      => $completed,
                'in_progress'    => $milestones->where('status', 'in_progress')->count(),
                'blocked'        => $milestones->where('status', 'blocked')->count(),
                'total_estimated'=> $totalCost,
                'total_actual'   => $actualCost,
                'progress_pct'   => $milestones->count() > 0 ? round(($completed / $milestones->count()) * 100) : 0,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'           => 'required|string|max:255',
            'description'     => 'nullable|string',
            'venue_site_id'   => 'nullable|exists:venue_sites,id',
            'category'        => 'required|in:planning,permits,demolition,construction,fit_out,equipment,testing,launch',
            'status'          => 'in:pending,in_progress,completed,blocked',
            'estimated_cost'  => 'nullable|numeric|min:0',
            'actual_cost'     => 'nullable|numeric|min:0',
            'planned_start'   => 'nullable|date',
            'planned_end'     => 'nullable|date',
            'actual_end'      => 'nullable|date',
            'order'           => 'nullable|integer',
            'notes'           => 'nullable|string',
        ]);

        $id = DB::table('renovation_milestones')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('renovation_milestones')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $milestone = DB::table('renovation_milestones')->find($id);
        if (!$milestone) return response()->json(['message' => 'Milestone not found'], 404);

        $validated = $request->validate([
            'title'          => 'sometimes|string|max:255',
            'description'    => 'nullable|string',
            'venue_site_id'  => 'nullable|exists:venue_sites,id',
            'category'       => 'sometimes|in:planning,permits,demolition,construction,fit_out,equipment,testing,launch',
            'status'         => 'sometimes|in:pending,in_progress,completed,blocked',
            'estimated_cost' => 'nullable|numeric|min:0',
            'actual_cost'    => 'nullable|numeric|min:0',
            'planned_start'  => 'nullable|date',
            'planned_end'    => 'nullable|date',
            'actual_end'     => 'nullable|date',
            'order'          => 'nullable|integer',
            'notes'          => 'nullable|string',
        ]);

        DB::table('renovation_milestones')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('renovation_milestones')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('renovation_milestones')->delete($id);
        return response()->json(null, 204);
    }

    /** Phase 4 summary */
    public function phase4Summary(): JsonResponse
    {
        $termSheets  = DB::table('term_sheets')->get();
        $milestones  = DB::table('renovation_milestones')->get();
        $events      = DB::table('events')->get();
        $streams     = DB::table('revenue_streams')->get();

        $activeStreams = $streams->whereIn('status', ['active', 'revenue_generating'])->count();

        return response()->json([
            'term_sheets' => [
                'total'       => $termSheets->count(),
                'signed'      => $termSheets->where('status', 'signed')->count(),
                'negotiating' => $termSheets->where('status', 'negotiating')->count(),
                'total_value' => $termSheets->sum('deal_value'),
            ],
            'renovation' => [
                'total'        => $milestones->count(),
                'completed'    => $milestones->where('status', 'completed')->count(),
                'in_progress'  => $milestones->where('status', 'in_progress')->count(),
                'total_cost'   => $milestones->sum('estimated_cost'),
                'progress_pct' => $milestones->count() > 0
                    ? round(($milestones->where('status', 'completed')->count() / $milestones->count()) * 100)
                    : 0,
            ],
            'events' => [
                'total'    => $events->count(),
                'upcoming' => $events->where('status', 'upcoming')->count(),
                'revenue'  => $events->sum('revenue'),
            ],
            'revenue_streams' => [
                'total'              => $streams->count(),
                'active'             => $activeStreams,
                'revenue_generating' => $streams->where('status', 'revenue_generating')->count(),
                'monthly_projection' => $streams->sum('monthly_projection'),
                'annual_projection'  => $streams->sum('annual_projection'),
            ],
            'gate4_ready' => (
                ($termSheets->where('status', 'signed')->count() >= 1 || $termSheets->where('status', 'negotiating')->count() >= 1) &&
                $milestones->count() >= 5 &&
                $events->where('status', 'upcoming')->count() >= 1 &&
                $activeStreams >= 3
            ),
        ]);
    }
}
