<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class LifeGoalController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('life_goals')
            ->where('user_id', $request->user()->id)
            ->orderBy('order')
            ->orderBy('target_date');

        if ($request->category)  $query->where('category', $request->category);
        if ($request->timeframe) $query->where('timeframe', $request->timeframe);
        if ($request->status)    $query->where('status', $request->status);

        $goals = $query->get();

        return response()->json([
            'data' => $goals,
            'meta' => [
                'total'       => $goals->count(),
                'completed'   => $goals->where('status', 'completed')->count(),
                'in_progress' => $goals->where('status', 'in_progress')->count(),
                'not_started' => $goals->where('status', 'not_started')->count(),
                'by_category' => $goals->groupBy('category')->map->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'         => 'required|string|max:255',
            'description'   => 'nullable|string',
            'category'      => 'in:financial,career,health,family,education,roar_arena,trading,personal,spiritual',
            'timeframe'     => 'in:1_month,3_months,6_months,1_year,3_years,5_years,10_years',
            'status'        => 'in:not_started,in_progress,completed,paused',
            'progress_pct'  => 'nullable|integer|min:0|max:100',
            'target_value'  => 'nullable|numeric',
            'current_value' => 'nullable|numeric',
            'unit'          => 'nullable|string|max:20',
            'target_date'   => 'nullable|date',
            'milestones'    => 'nullable|string',
            'notes'         => 'nullable|string',
            'order'         => 'nullable|integer',
        ]);

        $id = DB::table('life_goals')->insertGetId(array_merge($validated, [
            'user_id'    => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('life_goals')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $goal = DB::table('life_goals')->where('id', $id)->where('user_id', $request->user()->id)->first();
        if (!$goal) return response()->json(['message' => 'Goal not found'], 404);

        $validated = $request->validate([
            'title'         => 'sometimes|string|max:255',
            'description'   => 'nullable|string',
            'category'      => 'sometimes|in:financial,career,health,family,education,roar_arena,trading,personal,spiritual',
            'timeframe'     => 'sometimes|in:1_month,3_months,6_months,1_year,3_years,5_years,10_years',
            'status'        => 'sometimes|in:not_started,in_progress,completed,paused',
            'progress_pct'  => 'nullable|integer|min:0|max:100',
            'target_value'  => 'nullable|numeric',
            'current_value' => 'nullable|numeric',
            'unit'          => 'nullable|string|max:20',
            'target_date'   => 'nullable|date',
            'milestones'    => 'nullable|string',
            'notes'         => 'nullable|string',
            'order'         => 'nullable|integer',
        ]);

        if (isset($validated['status']) && $validated['status'] === 'completed') {
            $validated['completed_date'] = now()->toDateString();
            $validated['progress_pct']   = 100;
        }

        DB::table('life_goals')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('life_goals')->find($id));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::table('life_goals')->where('id', $id)->where('user_id', $request->user()->id)->delete();
        return response()->json(null, 204);
    }
}
