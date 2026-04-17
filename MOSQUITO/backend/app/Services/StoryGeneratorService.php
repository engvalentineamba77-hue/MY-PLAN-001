<?php

namespace App\Services;

use App\Models\Story;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class StoryGeneratorService
{
    /**
     * Generate a new African-inspired story using AI
     */
    public function generateStory(string $category = 'mystery'): ?Story
    {
        try {
            $prompt = $this->buildPrompt($category);
            
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . config('services.openai.api_key'),
                'Content-Type' => 'application/json',
            ])->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-4o',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are a master African storyteller. Generate authentic, culturally rich stories with deep wisdom and meaning. Each story must contain a subtle warning signal that the character ignores, followed by a consequence and a meaningful lesson.'
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'temperature' => 0.8,
                'max_tokens' => 1500,
            ]);

            if (!$response->successful()) {
                Log::error('Story generation failed', [
                    'status' => $response->status(),
                    'error' => $response->json()
                ]);
                return null;
            }

            $content = $response->json('choices.0.message.content');
            
            $story = $this->parseAndSaveStory($content, $category);
            
            if ($story) {
                // Auto-generate audio for new stories
                dispatch(function () use ($story) {
                    app(StoryAudioService::class)->generateAudio($story);
                });

                // Auto-generate primary language translations
                dispatch(function () use ($story) {
                    app(StoryTranslationService::class)->translateStory($story, 'fr');
                    app(StoryTranslationService::class)->translateStory($story, 'sw');
                });
            }

            return $story;

        } catch (\Exception $e) {
            Log::error('Story generator exception: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Build category-specific generation prompt
     */
    protected function buildPrompt(string $category): string
    {
        $categoryDescriptions = [
            'wisdom' => 'a story about life wisdom and ancestral knowledge',
            'warning' => 'a cautionary tale about ignoring small signs',
            'survival' => 'a story about resilience and survival against adversity',
            'love' => 'a spiritual love story that transcends the physical world',
            'mystery' => 'a mysterious tale that reveals hidden truths about reality',
        ];

        $description = $categoryDescriptions[$category] ?? $categoryDescriptions['mystery'];

        return "Generate a culturally inspired African $description with:

- A village or natural setting deeply connected to the land
- A relatable human character
- A small quiet warning signal (whisper) that appears subtly
- The character chooses to ignore this warning
- A natural and meaningful consequence
- A deep universal lesson at the end

Structure the story naturally. After the story, add exactly one line that starts with 'Whisper Insight:' followed by the core lesson.

Do not use western stereotypes. Focus on authentic human experiences, nature, and the wisdom of listening to quiet signals.";
    }

    /**
     * Parse AI response and save story to database
     */
    protected function parseAndSaveStory(string $content, string $category): ?Story
    {
        // Split story body and insight
        $parts = explode('Whisper Insight:', $content);
        
        $body = trim($parts[0]);
        $insight = isset($parts[1]) ? trim($parts[1]) : null;

        // Extract title from first line or generate
        $lines = explode("\n", $body);
        $title = count($lines) > 0 ? trim(str_replace(['#', '*', 'Title:'], '', $lines[0])) : 'Untitled Story';
        
        // Remove title from body
        if (count($lines) > 1) {
            $body = implode("\n", array_slice($lines, 1));
        }

        return Story::create([
            'title' => $title,
            'body' => $body,
            'insight' => $insight,
            'category' => $category,
            'is_ai_generated' => true,
            'published_at' => now(),
        ]);
    }

    /**
     * Generate daily morning wisdom story
     */
    public function generateMorningStory(): ?Story
    {
        return $this->generateStory('wisdom');
    }

    /**
     * Generate nightly mystery story
     */
    public function generateNightStory(): ?Story
    {
        return $this->generateStory('mystery');
    }

    /**
     * Set a story as the Daily Whisper highlight
     */
    public function setAsDailyWhisper(Story $story): bool
    {
        // Remove existing daily whisper flag
        Story::where('is_daily_whisper', true)->update(['is_daily_whisper' => false]);
        
        // Set new daily whisper
        return $story->update(['is_daily_whisper' => true]);
    }
}