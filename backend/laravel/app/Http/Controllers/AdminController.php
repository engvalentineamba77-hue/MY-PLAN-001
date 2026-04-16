<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AdminController extends Controller
{
    /** Full platform overview for admin */
    public function overview(): JsonResponse
    {
        return response()->json([
            'users'    => [
                'total'    => DB::table('users')->count(),
                'admins'   => DB::table('users')->where('role', 'admin')->count(),
                'talents'  => DB::table('users')->where('role', 'talent')->count(),
                'sponsors' => DB::table('users')->where('role', 'sponsor')->count(),
                'regular'  => DB::table('users')->where('role', 'user')->count(),
                'active'   => DB::table('users')->where('active', true)->count(),
            ],
            'talents'  => [
                'total'    => DB::table('talents')->count(),
                'verified' => DB::table('talents')->where('verified', true)->count(),
            ],
            'events'   => [
                'total'     => DB::table('events')->count(),
                'upcoming'  => DB::table('events')->where('status', 'upcoming')->count(),
                'completed' => DB::table('events')->where('status', 'completed')->count(),
                'revenue'   => DB::table('events')->sum('revenue'),
            ],
            'sponsors' => [
                'total'    => DB::table('sponsors')->count(),
                'active'   => DB::table('sponsors')->where('active', true)->count(),
                'platinum' => DB::table('sponsors')->where('sponsorship_level', 'platinum')->count(),
                'gold'     => DB::table('sponsors')->where('sponsorship_level', 'gold')->count(),
            ],
            'tickets'  => [
                'total'     => DB::table('tickets')->count(),
                'confirmed' => DB::table('tickets')->where('status', 'confirmed')->count(),
                'revenue'   => DB::table('tickets')->where('status', 'confirmed')->sum('total_price'),
            ],
            'reviews'  => [
                'total'    => DB::table('reviews')->count(),
                'approved' => DB::table('reviews')->where('approved', true)->count(),
                'avg_rating' => round(DB::table('reviews')->where('approved', true)->avg('rating') ?? 0, 1),
            ],
        ]);
    }

    /** List all users with pagination */
    public function users(Request $request): JsonResponse
    {
        $query = DB::table('users')->orderBy('created_at', 'desc');

        if ($request->search) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                  ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }
        if ($request->role) {
            $query->where('role', $request->role);
        }

        $users = $query->paginate($request->get('limit', 20));

        return response()->json([
            'data' => $users->items(),
            'meta' => [
                'total'        => $users->total(),
                'current_page' => $users->currentPage(),
                'last_page'    => $users->lastPage(),
                'per_page'     => $users->perPage(),
            ],
        ]);
    }

    /** Toggle user active status */
    public function toggleUser(Request $request, int $id): JsonResponse
    {
        $user = User::findOrFail($id);
        if ($user->id === $request->user()->id) {
            return response()->json(['message' => 'Cannot deactivate yourself'], 422);
        }
        $user->update(['active' => !$user->active]);
        return response()->json($user);
    }

    /** Verify a talent */
    public function verifyTalent(int $id): JsonResponse
    {
        $rows = DB::table('talents')->where('id', $id)->update(['verified' => true, 'updated_at' => now()]);
        if (!$rows) return response()->json(['message' => 'Talent not found'], 404);
        return response()->json(['message' => 'Talent verified', 'id' => $id]);
    }

    /** Approve/reject a review */
    public function moderateReview(Request $request, int $id): JsonResponse
    {
        $validated = $request->validate(['approved' => 'required|boolean']);
        DB::table('reviews')->where('id', $id)->update(['approved' => $validated['approved'], 'updated_at' => now()]);
        return response()->json(['message' => 'Review updated', 'id' => $id]);
    }

    /** Revenue report */
    public function revenueReport(): JsonResponse
    {
        $settings = DB::table('settings')->pluck('value', 'key');

        return response()->json([
            'monthly_income'   => (float) ($settings['monthly_income']   ?? 0),
            'monthly_expenses' => (float) ($settings['monthly_expenses'] ?? 0),
            'monthly_savings'  => max(0, (float)($settings['monthly_income'] ?? 0) - (float)($settings['monthly_expenses'] ?? 0)),
            'emergency_fund'   => (float) ($settings['emergency_fund_current'] ?? 0),
            'venue_fund'       => (float) ($settings['venue_fund_current']     ?? 0),
            'event_revenue'    => (float) DB::table('events')->sum('revenue'),
            'ticket_revenue'   => (float) DB::table('tickets')->where('status', 'confirmed')->sum('total_price'),
            'total_sponsors'   => DB::table('sponsors')->where('active', true)->count(),
            'sponsor_value'    => (float) DB::table('sponsors')->where('active', true)->sum('sponsorship_amount'),
        ]);
    }
}
