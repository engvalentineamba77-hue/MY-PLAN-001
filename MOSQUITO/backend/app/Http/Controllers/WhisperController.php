<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Services\WhisperDetector;
use App\Models\Whisper;

class WhisperController extends Controller
{
    protected WhisperDetector $detector;

    public function __construct(WhisperDetector $detector)
    {
        $this->detector = $detector;
    }

    /**
     * Log user activity for pattern detection
     */
    public function logActivity(Request $request)
    {
        $request->validate([
            'type' => 'required|string',
            'context' => 'required|string',
            'metadata' => 'sometimes|array',
            'severity' => 'sometimes|integer|min:1|max:10',
        ]);

        $log = $this->detector->logActivity(
            $request->user(),
            $request->type,
            $request->context,
            $request->metadata ?? [],
            $request->severity ?? 1
        );

        return response()->json([
            'message' => 'Activity logged',
            'log' => $log,
        ]);
    }

    /**
     * Get active whispers/alerts for current user
     */
    public function getAlerts(Request $request)
    {
        $whispers = Whisper::where('user_id', $request->user()->id)
            ->active()
            ->orderBy('triggered_at', 'desc')
            ->paginate(20);

        return response()->json($whispers);
    }

    /**
     * Mark whisper as read
     */
    public function markAsRead(Request $request, Whisper $whisper)
    {
        abort_if($whisper->user_id !== $request->user()->id, 403);

        $whisper->update(['read' => true]);

        return response()->json([
            'message' => 'Whisper marked as read',
            'whisper' => $whisper,
        ]);
    }
}