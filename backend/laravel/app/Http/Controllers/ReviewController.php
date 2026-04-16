<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class ReviewController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $type = $request->get('type', 'event'); // event, talent, venue
        $id   = $request->get('id');

        $query = DB::table('reviews')
            ->join('users', 'reviews.user_id', '=', 'users.id')
            ->select('reviews.*', 'users.name as reviewer_name')
            ->where('reviews.approved', true)
            ->orderBy('reviews.created_at', 'desc');

        if ($id) {
            $query->where('reviews.reviewable_type', $type)
                  ->where('reviews.reviewable_id', $id);
        }

        $reviews = $query->paginate($request->get('limit', 20));

        return response()->json([
            'data' => $reviews->items(),
            'meta' => [
                'total'        => $reviews->total(),
                'current_page' => $reviews->currentPage(),
                'last_page'    => $reviews->lastPage(),
                'per_page'     => $reviews->perPage(),
                'avg_rating'   => $id ? round(DB::table('reviews')
                    ->where('reviewable_type', $type)
                    ->where('reviewable_id', $id)
                    ->where('approved', true)
                    ->avg('rating') ?? 0, 1) : null,
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'reviewable_type' => 'required|in:event,talent,venue',
            'reviewable_id'   => 'required|integer',
            'rating'          => 'required|integer|min:1|max:5',
            'comment'         => 'nullable|string|max:1000',
        ]);

        // Prevent duplicate reviews
        $exists = DB::table('reviews')
            ->where('user_id', $request->user()->id)
            ->where('reviewable_type', $validated['reviewable_type'])
            ->where('reviewable_id', $validated['reviewable_id'])
            ->exists();

        if ($exists) {
            return response()->json(['message' => 'You have already reviewed this item.'], 422);
        }

        $id = DB::table('reviews')->insertGetId([
            'user_id'         => $request->user()->id,
            'reviewable_type' => $validated['reviewable_type'],
            'reviewable_id'   => $validated['reviewable_id'],
            'rating'          => $validated['rating'],
            'comment'         => $validated['comment'] ?? null,
            'verified'        => false,
            'approved'        => true,
            'created_at'      => now(),
            'updated_at'      => now(),
        ]);

        // Update talent rating if reviewing a talent
        if ($validated['reviewable_type'] === 'talent') {
            $avg = DB::table('reviews')
                ->where('reviewable_type', 'talent')
                ->where('reviewable_id', $validated['reviewable_id'])
                ->where('approved', true)
                ->avg('rating');
            DB::table('talents')
                ->where('id', $validated['reviewable_id'])
                ->update(['rating' => round($avg, 2)]);
        }

        return response()->json(DB::table('reviews')->find($id), 201);
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        $review = DB::table('reviews')->find($id);
        if (!$review) {
            return response()->json(['message' => 'Review not found'], 404);
        }
        if ($review->user_id !== $request->user()->id && $request->user()->role !== 'admin') {
            return response()->json(['message' => 'Unauthorized'], 403);
        }
        DB::table('reviews')->delete($id);
        return response()->json(null, 204);
    }
}
