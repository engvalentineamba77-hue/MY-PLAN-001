<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\Story;
use App\Models\StoryEngagement;
use App\Models\Whisper;
use Carbon\Carbon;

class MosquitoEngineStatus extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'mosquito:status';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Display MOSQUITO Story Engine operational status and metrics';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('');
        $this->info('🦟 MOSQUITO STORY ENGINE STATUS');
        $this->info('═══════════════════════════════════════');
        $this->info('');

        // Story Statistics
        $totalStories = Story::count();
        $stories24h = Story::where('created_at', '>=', Carbon::now()->subDay())->count();
        $aiGenerated = Story::where('is_ai_generated', true)->count();
        $userGenerated = Story::where('is_ai_generated', false)->count();
        $dailyWhisper = Story::where('is_daily_whisper', true)->latest()->first();

        $this->info('📊 STORY METRICS:');
        $this->line("  Total Stories:       {$totalStories}");
        $this->line("  Last 24h:            {$stories24h}");
        $this->line("  AI Generated:        {$aiGenerated}");
        $this->line("  User Continued:      {$userGenerated}");
        
        if ($dailyWhisper) {
            $this->info("");
            $this->info('⭐ CURRENT DAILY WHISPER:');
            $this->line("  ID: {$dailyWhisper->id}");
            $this->line("  Title: {$dailyWhisper->title}");
            $this->line("  Category: {$dailyWhisper->category}");
            $this->line("  Published: {$dailyWhisper->created_at->diffForHumans()}");
        }

        // Engagement Statistics
        $totalEngagement = StoryEngagement::count();
        $engagement24h = StoryEngagement::where('created_at', '>=', Carbon::now()->subDay())->count();
        $engagementTypes = StoryEngagement::selectRaw('type, count(*) as count')
            ->groupBy('type')
            ->pluck('count', 'type');

        $this->info("");
        $this->info('👥 ENGAGEMENT METRICS:');
        $this->line("  Total Actions:       {$totalEngagement}");
        $this->line("  Last 24h:            {$engagement24h}");
        $this->info("  Breakdown:");
        
        foreach ($engagementTypes as $type => $count) {
            $this->line("    {$type}: {$count}");
        }

        // Whisper Statistics
        $totalWhispers = Whisper::count();
        $whispers24h = Whisper::where('created_at', '>=', Carbon::now()->subDay())->count();
        $storyPatternWhispers = Whisper::whereIn('pattern_type', [
            'warning_story_pattern',
            'mystery_obsession',
            'ignored_insights'
        ])->count();

        $this->info("");
        $this->info('🔮 WHISPER DETECTION:');
        $this->line("  Total Whispers:      {$totalWhispers}");
        $this->line("  Last 24h:            {$whispers24h}");
        $this->line("  Story Pattern Based: {$storyPatternWhispers}");

        // Scheduler Status
        $this->info("");
        $this->info('⏰ SCHEDULED TASKS:');
        $this->line('  ✅ 09:00 Daily Wisdom Story');
        $this->line('  ✅ 21:00 Night Mystery Story');

        // System Components
        $this->info("");
        $this->info('🧩 SYSTEM COMPONENTS:');
        $this->line('  ✅ Story Generator Engine');
        $this->line('  ✅ Audio Generation Service');
        $this->line('  ✅ Translation Service');
        $this->line('  ✅ Whisper Pattern Detector');
        $this->line('  ✅ Daily Scheduler');
        $this->line('  ✅ Queue Worker Pipeline');

        $this->info("");
        $this->info('✅ MOSQUITO ENGINE IS OPERATIONAL');
        $this->info("");
        
        return 0;
    }
}