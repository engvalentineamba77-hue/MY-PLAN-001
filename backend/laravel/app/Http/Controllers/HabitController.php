<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class HabitController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $habits = DB::table('habits')
            ->where('user_id', $request->user()->id)
            ->where('active', true)
            ->orderBy('category')
            ->orderBy('title')
            ->get();

        $today = now()->toDateString();
        $completedToday = DB::table('habit_logs')
            ->where('user_id', $request->user()->id)
            ->whereDate('completed_date', $today)
            ->pluck('habit_id')
            ->toArray();

        return response()->json([
            'data'            => $habits,
            'completed_today' => $completedToday,
            'meta' => [
                'total'           => $habits->count(),
                'completed_today' => count($completedToday),
                'pending_today'   => $habits->count() - count($completedToday),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'          => 'required|string|max:255',
            'description'    => 'nullable|string',
            'category'       => 'in:health,discipline,learning,finance,career,family,spiritual',
            'frequency'      => 'in:daily,weekly',
            'icon'           => 'nullable|string|max:10',
            'color'          => 'nullable|string|max:20',
            'target_streak'  => 'nullable|integer|min:1',
            'reminder_time'  => 'nullable|date_format:H:i',
        ]);

        $id = DB::table('habits')->insertGetId(array_merge($validated, [
            'user_id'    => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('habits')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $habit = DB::table('habits')->where('id', $id)->where('user_id', $request->user()->id)->first();
        if (!$habit) return response()->json(['message' => 'Habit not found'], 404);

        $validated = $request->validate([
            'title'         => 'sometimes|string|max:255',
            'description'   => 'nullable|string',
            'category'      => 'sometimes|in:health,discipline,learning,finance,career,family,spiritual',
            'frequency'     => 'sometimes|in:daily,weekly',
            'icon'          => 'nullable|string|max:10',
            'color'         => 'nullable|string|max:20',
            'target_streak' => 'nullable|integer|min:1',
            'active'        => 'sometimes|boolean',
            'reminder_time' => 'nullable|date_format:H:i',
        ]);

        DB::table('habits')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('habits')->find($id));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::table('habit_logs')->where('habit_id', $id)->delete();
        DB::table('habits')->where('id', $id)->where('user_id', $request->user()->id)->delete();
        return response()->json(null, 204);
    }

    /** Toggle habit completion for today */
    public function toggle(Request $request, int $id): JsonResponse
    {
        $habit = DB::table('habits')->where('id', $id)->where('user_id', $request->user()->id)->first();
        if (!$habit) return response()->json(['message' => 'Habit not found'], 404);

        $today  = now()->toDateString();
        $userId = $request->user()->id;

        $existing = DB::table('habit_logs')
            ->where('habit_id', $id)
            ->where('user_id', $userId)
            ->whereDate('completed_date', $today)
            ->first();

        if ($existing) {
            // Un-complete
            DB::table('habit_logs')->where('id', $existing->id)->delete();
            $streak = max(0, $habit->current_streak - 1);
            DB::table('habits')->where('id', $id)->update([
                'current_streak'    => $streak,
                'total_completions' => max(0, $habit->total_completions - 1),
                'updated_at'        => now(),
            ]);
            return response()->json(['completed' => false, 'streak' => $streak]);
        } else {
            // Complete
            DB::table('habit_logs')->insert([
                'habit_id'       => $id,
                'user_id'        => $userId,
                'completed_date' => $today,
                'created_at'     => now(),
                'updated_at'     => now(),
            ]);

            // Calculate streak
            $yesterday = now()->subDay()->toDateString();
            $hadYesterday = DB::table('habit_logs')
                ->where('habit_id', $id)
                ->whereDate('completed_date', $yesterday)
                ->exists();

            $newStreak = $hadYesterday ? $habit->current_streak + 1 : 1;
            $longest   = max($habit->longest_streak, $newStreak);

            DB::table('habits')->where('id', $id)->update([
                'current_streak'    => $newStreak,
                'longest_streak'    => $longest,
                'total_completions' => $habit->total_completions + 1,
                'last_completed'    => $today,
                'updated_at'        => now(),
            ]);

            return response()->json(['completed' => true, 'streak' => $newStreak]);
        }
    }

    /** Get habit log history */
    public function history(Request $request, int $id): JsonResponse
    {
        $logs = DB::table('habit_logs')
            ->where('habit_id', $id)
            ->where('user_id', $request->user()->id)
            ->orderBy('completed_date', 'desc')
            ->limit(90)
            ->pluck('completed_date');

        return response()->json(['dates' => $logs]);
    }
}
