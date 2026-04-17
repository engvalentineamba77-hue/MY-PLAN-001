<?php

namespace App\Services;

use App\Models\Story;
use App\Models\StoryTranslation;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class StoryTranslationService
{
    /**
     * Translate story to target language
     */
    public function translateStory(Story $story, string $targetLanguage): ?StoryTranslation
    {
        try {
            $prompt = $this->buildTranslationPrompt($story, $targetLanguage);
            
            $response = Http::withHeaders([
                'Authorization' => 'Bearer ' . config('services.openai.api_key'),
                'Content-Type' => 'application/json',
            ])->post('https://api.openai.com/v1/chat/completions', [
                'model' => 'gpt-4o',
                'messages' => [
                    [
                        'role' => 'system',
                        'content' => 'You are an expert cultural translator. Translate stories while preserving the original tone, rhythm, cultural context, and meaning. Do not westernize or change the original message. Keep all wisdom and metaphors intact.'
                    ],
                    [
                        'role' => 'user',
                        'content' => $prompt
                    ]
                ],
                'temperature' => 0.3,
            ]);

            if (!$response->successful()) {
                Log::error('Story translation failed', [
                    'story_id' => $story->id,
                    'language' => $targetLanguage,
                    'status' => $response->status()
                ]);
                return null;
            }

            $content = $response->json('choices.0.message.content');
            
            return $this->parseAndSaveTranslation($story, $content, $targetLanguage);

        } catch (\Exception $e) {
            Log::error('Translation exception: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Build translation prompt
     */
    protected function buildTranslationPrompt(Story $story, string $targetLanguage): string
    {
        return "Translate this entire story accurately to {$targetLanguage}. Maintain all original meaning, feeling, and cultural context.

Title: {$story->title}

--- STORY BODY ---
{$story->body}

--- INSIGHT ---
{$story->insight}

Respond with EXACTLY:

TRANSLATED TITLE: [your translated title here]

TRANSLATED BODY:
[your translated story here]

TRANSLATED INSIGHT: [your translated insight here]

Do not add anything else. Do not include explanations. Only provide the translated content exactly as requested.";
    }

    /**
     * Parse AI response and save translation
     */
    protected function parseAndSaveTranslation(Story $story, string $content, string $language): ?StoryTranslation
    {
        // Extract parts
        $title = $this->extractSection($content, 'TRANSLATED TITLE:');
        $body = $this->extractSection($content, 'TRANSLATED BODY:');
        $insight = $this->extractSection($content, 'TRANSLATED INSIGHT:');

        if (empty($title) || empty($body)) {
            Log::warning('Incomplete translation received', ['story_id' => $story->id]);
            return null;
        }

        return StoryTranslation::create([
            'story_id' => $story->id,
            'language_code' => $language,
            'translated_title' => $title,
            'translated_body' => $body,
            'translated_insight' => $insight,
            'is_ai_generated' => true,
        ]);
    }

    /**
     * Extract text section from response
     */
    protected function extractSection(string $content, string $marker): ?string
    {
        $parts = explode($marker, $content);
        if (count($parts) < 2) {
            return null;
        }

        $text = trim($parts[1]);
        
        // Find next marker if exists
        $nextMarker = strpos($text, 'TRANSLATED');
        if ($nextMarker !== false) {
            $text = trim(substr($text, 0, $nextMarker));
        }

        return $text ?: null;
    }

    /**
     * Translate story to all supported languages
     */
    public function translateAllLanguages(Story $story): array
    {
        $results = [];
        $languages = ['fr', 'es', 'sw', 'yo', 'ha', 'ig'];

        foreach ($languages as $language) {
            $results[$language] = $this->translateStory($story, $language);
        }

        return $results;
    }
}