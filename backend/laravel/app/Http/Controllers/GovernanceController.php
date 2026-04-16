<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class GovernanceController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('governance_items')
            ->join('users', 'governance_items.created_by', '=', 'users.id')
            ->select('governance_items.*', 'users.name as created_by_name')
            ->orderBy('governance_items.priority', 'asc')
            ->orderBy('governance_items.created_at', 'desc');

        if ($request->category) $query->where('governance_items.category', $request->category);
        if ($request->status)   $query->where('governance_items.status', $request->status);

        $items = $query->get();

        return response()->json([
            'data' => $items,
            'meta' => [
                'total'    => $items->count(),
                'active'   => $items->where('status', 'active')->count(),
                'approved' => $items->where('status', 'approved')->count(),
                'draft'    => $items->where('status', 'draft')->count(),
                'by_category' => $items->groupBy('category')->map->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'          => 'required|string|max:255',
            'description'    => 'nullable|string',
            'category'       => 'required|in:charter,board,policy,audit,expansion,education,community,structure,policies,roles,compliance',
            'status'         => 'in:draft,approved,implemented',
            'priority'       => 'sometimes|integer|min:1|max:3',
            'content'        => 'nullable|string',
            'notes'          => 'nullable|string',
            'target_date'    => 'nullable|date',
            'completed_date' => 'nullable|date',
            'owner'          => 'nullable|string',
        ]);

        $id = DB::table('governance_items')->insertGetId(array_merge($validated, [
            'created_by' => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('governance_items')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $item = DB::table('governance_items')->find($id);
        if (!$item) return response()->json(['message' => 'Item not found'], 404);

        $validated = $request->validate([
            'title'          => 'sometimes|string|max:255',
            'description'    => 'nullable|string',
            'category'       => 'sometimes|in:charter,board,policy,audit,expansion,education,community,structure,policies,roles,compliance',
            'status'         => 'sometimes|in:draft,approved,implemented',
            'priority'       => 'sometimes|integer|min:1|max:3',
            'content'        => 'nullable|string',
            'notes'          => 'nullable|string',
            'target_date'    => 'nullable|date',
            'completed_date' => 'nullable|date',
            'owner'          => 'nullable|string',
        ]);

        DB::table('governance_items')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('governance_items')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('governance_items')->delete($id);
        return response()->json(null, 204);
    }

    public function phase5Summary(): JsonResponse
    {
        $items   = DB::table('governance_items')->get();
        $venues  = DB::table('venues')->where('active', true)->count();
        $talents = DB::table('talents')->count();
        $events  = DB::table('events')->count();
        $revenue = DB::table('events')->sum('revenue');

        return response()->json([
            'governance' => [
                'total'     => $items->count(),
                'active'    => $items->where('status', 'active')->count(),
                'approved'  => $items->where('status', 'approved')->count(),
                'charter'   => $items->where('category', 'charter')->count(),
                'education' => $items->where('category', 'education')->count(),
                'expansion' => $items->where('category', 'expansion')->count(),
            ],
            'scale' => [
                'venues'  => $venues,
                'talents' => $talents,
                'events'  => $events,
                'revenue' => $revenue,
            ],
            'gate5_ready' => (
                $items->where('status', 'approved')->count() >= 1 &&
                $venues > 0
            ),
        ]);
    }
}
