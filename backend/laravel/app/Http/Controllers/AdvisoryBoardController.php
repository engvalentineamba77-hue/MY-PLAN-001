<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class AdvisoryBoardController extends Controller
{
    public function index(): JsonResponse
    {
        $members = DB::table('advisory_board')->orderBy('status')->orderBy('name')->get();
        return response()->json([
            'data' => $members,
            'meta' => [
                'total'     => $members->count(),
                'active'    => $members->where('status', 'active')->count(),
                'confirmed' => $members->where('status', 'confirmed')->count(),
                'invited'   => $members->where('status', 'invited')->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name'         => 'required|string|max:255',
            'title'        => 'required|string|max:255',
            'email'        => 'nullable|email',
            'phone'        => 'nullable|string',
            'expertise'    => 'required|in:business,legal,finance,technology,entertainment,marketing,operations,community',
            'status'       => 'in:invited,confirmed,active,inactive',
            'bio'          => 'nullable|string',
            'linkedin_url' => 'nullable|url',
            'joined_date'  => 'nullable|date',
            'contributions'=> 'nullable|string',
        ]);

        $id = DB::table('advisory_board')->insertGetId(array_merge($validated, [
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('advisory_board')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $member = DB::table('advisory_board')->find($id);
        if (!$member) return response()->json(['message' => 'Member not found'], 404);

        $validated = $request->validate([
            'name'         => 'sometimes|string|max:255',
            'title'        => 'sometimes|string|max:255',
            'email'        => 'nullable|email',
            'phone'        => 'nullable|string',
            'expertise'    => 'sometimes|in:business,legal,finance,technology,entertainment,marketing,operations,community',
            'status'       => 'sometimes|in:invited,confirmed,active,inactive',
            'bio'          => 'nullable|string',
            'linkedin_url' => 'nullable|url',
            'joined_date'  => 'nullable|date',
            'contributions'=> 'nullable|string',
        ]);

        DB::table('advisory_board')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('advisory_board')->find($id));
    }

    public function destroy(int $id): JsonResponse
    {
        DB::table('advisory_board')->delete($id);
        return response()->json(null, 204);
    }
}
