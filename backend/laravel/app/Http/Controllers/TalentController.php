<?php

namespace App\Http\Controllers;

use App\Models\Talent;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;

class TalentController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = Talent::with('user');

        if ($request->search) {
            $query->search($request->search);
        }
        if ($request->category) {
            $query->byCategory($request->category);
        }

        $talents = $query->paginate($request->get('limit', 20));

        return response()->json([
            'data' => $talents->items(),
            'meta' => [
                'total' => $talents->total(),
                'current_page' => $talents->currentPage(),
                'last_page' => $talents->lastPage(),
                'per_page' => $talents->perPage(),
            ]
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'stage_name'   => 'required|string|max:255',
            'category'     => 'required|in:music,comedy,theater,dance,spoken_word,other',
            'bio'          => 'required|string',
            'phone'        => 'nullable|string|max:20',
            'social_links' => 'nullable|array',
            'booking_rate' => 'nullable|numeric|min:0',
            'availability' => 'nullable|array',
            'youtube_url'  => 'nullable|url',
            'instagram_url'=> 'nullable|url',
            'twitter_url'  => 'nullable|url',
        ]);

        $validated['user_id'] = $request->user()->id;
        $talent = Talent::create($validated);

        return response()->json($talent->load('user'), 201);
    }

    public function show(Talent $talent): JsonResponse
    {
        return response()->json($talent->load('user'));
    }

    public function update(Request $request, Talent $talent): JsonResponse
    {
        if ($talent->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $validated = $request->validate([
            'stage_name'   => 'sometimes|string|max:255',
            'category'     => 'sometimes|in:music,comedy,theater,dance,spoken_word,other',
            'bio'          => 'sometimes|string',
            'phone'        => 'nullable|string|max:20',
            'social_links' => 'nullable|array',
            'booking_rate' => 'nullable|numeric|min:0',
            'availability' => 'nullable|array',
            'youtube_url'  => 'nullable|url',
            'instagram_url'=> 'nullable|url',
            'twitter_url'  => 'nullable|url',
        ]);

        $talent->update($validated);

        return response()->json($talent->load('user'));
    }

    public function destroy(Request $request, Talent $talent): JsonResponse
    {
        if ($talent->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        $talent->delete();

        return response()->json(['message' => 'Talent deleted successfully']);
    }
}
