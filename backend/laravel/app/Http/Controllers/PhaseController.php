<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Phase;
use App\Models\Deliverable;
use Illuminate\Http\JsonResponse;

class PhaseController extends Controller
{
    public function index(): JsonResponse
    {
        $phases = Phase::with('deliverables')->orderBy('order')->get();
        return response()->json([
            'data' => $phases,
            'meta' => ['total' => $phases->count()],
        ]);
    }

    public function show(Phase $phase): JsonResponse
    {
        return response()->json($phase->load('deliverables'));
    }

    public function updateProgress(Request $request, Phase $phase): JsonResponse
    {
        $validated = $request->validate([
            'deliverable_id' => 'required|exists:deliverables,id',
            'completed'      => 'required|boolean',
            'notes'          => 'nullable|string',
        ]);

        $deliverable = Deliverable::findOrFail($validated['deliverable_id']);

        // Ensure deliverable belongs to this phase
        if ($deliverable->phase_id !== $phase->id) {
            return response()->json(['message' => 'Deliverable does not belong to this phase.'], 422);
        }

        $deliverable->update([
            'completed'      => $validated['completed'],
            'notes'          => $validated['notes'] ?? $deliverable->notes,
            'completed_date' => $validated['completed'] ? now() : null,
        ]);

        // Auto-update phase status based on deliverable completion
        $phase->load('deliverables');
        $total     = $phase->deliverables->count();
        $completed = $phase->deliverables->where('completed', true)->count();

        if ($total > 0) {
            if ($completed === $total) {
                $phase->update(['status' => 'completed']);
            } elseif ($completed > 0 && $phase->status === 'not_started') {
                $phase->update(['status' => 'in_progress']);
            } elseif ($completed === 0 && $phase->status !== 'blocked') {
                $phase->update(['status' => 'not_started']);
            }
        }

        return response()->json($deliverable->fresh());
    }

    public function getDeliverables(Phase $phase): JsonResponse
    {
        $deliverables = $phase->deliverables()->orderBy('id')->get();
        return response()->json($deliverables);
    }
}
