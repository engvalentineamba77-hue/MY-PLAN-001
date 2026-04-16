<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class TaskController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $query = DB::table('tasks')
            ->where('user_id', $request->user()->id)
            ->orderBy('order')
            ->orderByRaw("CASE status WHEN 'pending' THEN 0 WHEN 'in_progress' THEN 1 WHEN 'completed' THEN 2 ELSE 3 END")
            ->orderBy('due_date');

        if ($request->category) $query->where('category', $request->category);
        if ($request->status)   $query->where('status', $request->status);
        if ($request->date)     $query->whereDate('due_date', $request->date);

        $tasks = $query->get();

        return response()->json([
            'data' => $tasks,
            'meta' => [
                'total'       => $tasks->count(),
                'pending'     => $tasks->where('status', 'pending')->count(),
                'in_progress' => $tasks->where('status', 'in_progress')->count(),
                'completed'   => $tasks->where('status', 'completed')->count(),
                'today'       => $tasks->filter(fn($t) => $t->due_date === now()->toDateString())->count(),
            ],
        ]);
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'title'      => 'required|string|max:255',
            'description'=> 'nullable|string',
            'category'   => 'in:daily,weekly,project,habit,goal,career,trading,roar_arena,personal,family',
            'priority'   => 'in:high,medium,low',
            'status'     => 'in:pending,in_progress,completed,cancelled,deferred',
            'due_date'   => 'nullable|date',
            'recurring'  => 'boolean',
            'recurrence' => 'nullable|in:daily,weekly,monthly',
            'notes'      => 'nullable|string',
            'order'      => 'nullable|integer',
        ]);

        $id = DB::table('tasks')->insertGetId(array_merge($validated, [
            'user_id'    => $request->user()->id,
            'created_at' => now(),
            'updated_at' => now(),
        ]));

        return response()->json(DB::table('tasks')->find($id), 201);
    }

    public function update(Request $request, int $id): JsonResponse
    {
        $task = DB::table('tasks')->where('id', $id)->where('user_id', $request->user()->id)->first();
        if (!$task) return response()->json(['message' => 'Task not found'], 404);

        $validated = $request->validate([
            'title'       => 'sometimes|string|max:255',
            'description' => 'nullable|string',
            'category'    => 'sometimes|in:daily,weekly,project,habit,goal,career,trading,roar_arena,personal,family',
            'priority'    => 'sometimes|in:high,medium,low',
            'status'      => 'sometimes|in:pending,in_progress,completed,cancelled,deferred',
            'due_date'    => 'nullable|date',
            'recurring'   => 'sometimes|boolean',
            'recurrence'  => 'nullable|in:daily,weekly,monthly',
            'notes'       => 'nullable|string',
            'order'       => 'nullable|integer',
        ]);

        // Auto-set completed_at
        if (isset($validated['status']) && $validated['status'] === 'completed') {
            $validated['completed_at'] = now();
        }

        DB::table('tasks')->where('id', $id)->update(array_merge($validated, ['updated_at' => now()]));
        return response()->json(DB::table('tasks')->find($id));
    }

    public function destroy(Request $request, int $id): JsonResponse
    {
        DB::table('tasks')->where('id', $id)->where('user_id', $request->user()->id)->delete();
        return response()->json(null, 204);
    }

    public function todaySummary(Request $request): JsonResponse
    {
        $userId = $request->user()->id;
        $today  = now()->toDateString();

        $tasks = DB::table('tasks')
            ->where('user_id', $userId)
            ->whereDate('due_date', $today)
            ->get();

        $habits = DB::table('habits')
            ->where('user_id', $userId)
            ->where('active', true)
            ->get();

        $completedHabits = DB::table('habit_logs')
            ->where('user_id', $userId)
            ->whereDate('completed_date', $today)
            ->pluck('habit_id')
            ->toArray();

        return response()->json([
            'date'            => $today,
            'tasks'           => $tasks,
            'habits'          => $habits,
            'completed_habits'=> $completedHabits,
            'summary' => [
                'tasks_total'     => $tasks->count(),
                'tasks_done'      => $tasks->where('status', 'completed')->count(),
                'habits_total'    => $habits->count(),
                'habits_done'     => count($completedHabits),
                'completion_pct'  => ($tasks->count() + $habits->count()) > 0
                    ? round((($tasks->where('status', 'completed')->count() + count($completedHabits)) / ($tasks->count() + $habits->count())) * 100)
                    : 0,
            ],
        ]);
    }
}
