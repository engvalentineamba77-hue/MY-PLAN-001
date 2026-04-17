<?php

namespace App\Services;

use App\Models\Story;
use App\Models\StoryAudio;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Storage;

class StoryAudioService
{
    /**
     * Generate audio narration for a story using ElevenLabs / OpenAI TTS
     */
    public function generateAudio(Story $story, string $language = 'en', string $voice = 'default'): ?StoryAudio
    {
        try {
            $audioContent = $this->generateTextToSpeech($story->title . "\n\n" . $story->body, $language, $voice);
            
            if (!$audioContent) {
                return null;
            }

            $filename = "stories/{$story->id}/audio_{$language}.mp3";
            Storage::put($filename, $audioContent);

            return StoryAudio::create([
                'story_id' => $story->id,
                'language_code' => $language,
                'audio_url' => Storage::url($filename),
                'voice' => $voice,
                'duration_seconds' => $this->estimateDuration($story->body),
                'is_ai_generated' => true,
            ]);

        } catch (\Exception $e) {
            Log::error('Story audio generation failed: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Call TTS service to generate audio
     */
    protected function generateTextToSpeech(string $text, string $language, string $voice): ?string
    {
        $response = Http::withHeaders([
            'Authorization' => 'Bearer ' . config('services.openai.api_key'),
            'Content-Type' => 'application/json',
        ])->post('https://api.openai.com/v1/audio/speech', [
            'model' => 'tts-1-hd',
            'input' => $text,
            'voice' => $voice === 'default' ? 'alloy' : $voice,
            'response_format' => 'mp3',
            'speed' => 0.92,
        ]);

        return $response->successful() ? $response->body() : null;
    }

    /**
     * Estimate audio duration based on text length
     */
    protected function estimateDuration(string $text): int
    {
        // Average reading speed: 130 words per minute
        $wordCount = str_word_count($text);
        return (int) ceil(($wordCount / 130) * 60);
    }

    /**
     * Generate audio for all languages supported
     */
    public function generateAllAudio(Story $story): array
    {
        $results = [];
        $languages = ['en', 'fr', 'es', 'sw', 'yo'];

        foreach ($languages as $language) {
            $results[$language] = $this->generateAudio($story, $language);
        }

        return $results;
    }
}