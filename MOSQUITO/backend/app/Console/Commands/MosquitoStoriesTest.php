<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\StoryGeneratorService;
use Illuminate\Support\Facades\Http;

class MosquitoStoriesTest extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'mosquito:stories-test';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test the MOSQUITO Story Generation Engine end-to-end';

    /**
     * Execute the console command.
     */
    public function handle(StoryGeneratorService $generator)
    {
        $this->info('🧟 MOSQUITO STORY ENGINE TEST');
        $this->line('');

        // Step 1: Test AI Connection
        $this->info('📡 Testing OpenAI API connection...');
        
        try {
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . config('services.openai.api_key'),
            ])->get('https://api.openai.com/v1/models/gpt-4o');

            if ($response->successful()) {
                $this->info('✅ API connection successful');
            } else {
                $this->error('❌ API connection failed: ' . $response->status());
                return 1;
            }
        } catch (\Exception $e) {
            $this->error('❌ API exception: ' . $e->getMessage());
            return 1;
        }

        $this->line('');

        // Step 2: Generate test story
        $this->info('📖 Generating test story...');
        
        $story = $generator->generateStory('mystery');
        
        if (!$story) {
            $this->error('❌ Story generation failed');
            return 1;
        }

        $this->info('✅ Story generated successfully');
        $this->line('');
        $this->info('📚 STORY DETAILS:');
        $this->line("ID: {$story->id}");
        $this->line("Title: {$story->title}");
        $this->line("Category: {$story->category}");
        $this->line("Length: " . strlen($story->body) . " characters");
        $this->line('');
        
        if ($story->insight) {
            $this->info('🔮 WHISPER INSIGHT:');
            $this->line($story->insight);
        }

        $this->line('');
        $this->line('');

        // Step 3: Test Daily Whisper
        $this->info('⭐ Setting as Daily Whisper...');
        $generator->setAsDailyWhisper($story);
        
        $this->info('✅ Daily Whisper set');

        $this->line('');
        $this->info('✅ ALL TESTS PASSED');
        $this->info('🦟 MOSQUITO Story Engine is ready');
        
        return 0;
    }
}