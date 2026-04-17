<?php

namespace App\Services;

use App\Models\User;
use App\Models\Whisper;
use App\Models\WhisperLog;
use Carbon\Carbon;

class WhisperDetector
{
    /**
     * Analyze user behavior and trigger whispers if patterns are detected
     */
    public function analyzeUser(User $user): void
    {
        $this->detectStressPatterns($user);
        $this->detectInactivity($user);
        $this->detectRepetitivePatterns($user);
        $this->detectEmotionalPatterns($user);
        $this->detectStoryReadingPatterns($user);
    }

    /**
     * Detect stress patterns based on user activity
     */
    protected function detectStressPatterns(User $user): void
    {
        $stressLogs = WhisperLog::where('user_id', $user->id)
            ->where('type', 'stress')
            ->where('created_at', '>=', Carbon::now()->subHours(24))
            ->count();

        if ($stressLogs >= 3) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_MEDIUM,
                'A pattern is forming. You seem to be carrying something heavy. Take a breath.',
                'stress_pattern',
                ['count' => $stressLogs, 'period' => '24h']
            );
        }

        if ($stressLogs >= 7) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_URGENT,
                'You have been under strain. It is okay to slow down. Others are here too.',
                'stress_critical',
                ['count' => $stressLogs, 'period' => '24h']
            );
        }
    }

    /**
     * Detect user inactivity patterns
     */
    protected function detectInactivity(User $user): void
    {
        $lastActivity = $user->logs()->latest()->first();

        if (!$lastActivity || $lastActivity->created_at->diffInDays(Carbon::now()) >= 3) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_SOFT,
                'It has been quiet here. We notice. Whenever you are ready, we are waiting.',
                'inactivity',
                ['days_inactive' => $lastActivity ? $lastActivity->created_at->diffInDays(Carbon::now()) : 3]
            );
        }
    }

    /**
     * Detect repetitive behavior patterns
     */
    protected function detectRepetitivePatterns(User $user): void
    {
        $repetitionLogs = WhisperLog::where('user_id', $user->id)
            ->where('type', 'repetition')
            ->where('created_at', '>=', Carbon::now()->subHours(6))
            ->count();

        if ($repetitionLogs >= 5) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_MEDIUM,
                'You are going in circles. There is another way. You just cannot see it yet.',
                'repetitive_behavior',
                ['count' => $repetitionLogs]
            );
        }
    }

    /**
     * Detect emotional patterns
     */
    protected function detectEmotionalPatterns(User $user): void
    {
        $negativeLogs = WhisperLog::where('user_id', $user->id)
            ->whereIn('type', ['sadness', 'anger', 'frustration'])
            ->where('created_at', '>=', Carbon::now()->subDays(3))
            ->count();

        if ($negativeLogs >= 10) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_SOFT,
                'The storm will pass. It always passes.',
                'emotional_pattern',
                ['negative_count' => $negativeLogs]
            );
        }
    }

    /**
     * Log a user action for pattern detection
     */
    public function logActivity(User $user, string $type, string $context, array $metadata = [], int $severity = 1): WhisperLog
    {
        $log = WhisperLog::create([
            'user_id' => $user->id,
            'type' => $type,
            'context' => $context,
            'metadata' => $metadata,
            'severity' => $severity,
            'processed' => false,
        ]);

        // Run analysis after logging
        $this->analyzeUser($user);

        return $log;
    }

    /**
     * Detect story reading behavior patterns
     */
    protected function detectStoryReadingPatterns(User $user): void
    {
        // Count warning stories read in last 7 days
        $warningStories = \App\Models\StoryEngagement::where('user_id', $user->id)
            ->where('type', 'listen')
            ->whereHas('story', function ($query) {
                $query->where('category', 'warning');
            })
            ->where('created_at', '>=', Carbon::now()->subDays(7))
            ->count();

        if ($warningStories >= 5) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_SOFT,
                'You are drawn to warnings. Pay attention. The stories are speaking to you.',
                'warning_story_pattern',
                ['count' => $warningStories]
            );
        }

        // Detect user who only reads mystery stories
        $mysteryRatio = \App\Models\StoryEngagement::where('user_id', $user->id)
            ->where('type', 'listen')
            ->whereHas('story', function ($query) {
                $query->where('category', 'mystery');
            })
            ->where('created_at', '>=', Carbon::now()->subDays(14))
            ->count() / max(1, \App\Models\StoryEngagement::where('user_id', $user->id)
                ->where('type', 'listen')
                ->where('created_at', '>=', Carbon::now()->subDays(14))
                ->count());

        if ($mysteryRatio > 0.8) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_MEDIUM,
                'Mystery follows you. What are you searching for? It is closer than you think.',
                'mystery_obsession',
                ['ratio' => $mysteryRatio]
            );
        }

        // Detect user who ignores story insights
        $ignoredInsights = \App\Models\StoryEngagement::where('user_id', $user->id)
            ->where('type', 'listen')
            ->whereNull('content')
            ->where('created_at', '>=', Carbon::now()->subDays(3))
            ->count();

        if ($ignoredInsights >= 3) {
            $this->triggerWhisper(
                $user,
                Whisper::LEVEL_SOFT,
                'You listen but do not hear. The whisper is in the silence between words.',
                'ignored_insights',
                ['count' => $ignoredInsights]
            );
        }
    }

    /**
     * Trigger a whisper alert for a user
     */
    protected function triggerWhisper(User $user, string $level, string $message, string $patternType, array $patternData): void
    {
        // Prevent duplicate whispers in same period
        $existing = Whisper::where('user_id', $user->id)
            ->where('pattern_type', $patternType)
            ->where('created_at', '>=', Carbon::now()->subHours(6))
            ->exists();

        if (!$existing) {
            Whisper::create([
                'user_id' => $user->id,
                'message' => $message,
                'level' => $level,
                'pattern_type' => $patternType,
                'pattern_data' => $patternData,
            ]);
        }
    }
}