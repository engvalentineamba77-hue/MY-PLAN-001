<?php

namespace App\Services;

/**
 * OpenAIService - The Intelligence Stream
 * Synthesis: Brutalist modularity with soulful flow.
 */
class OpenAIService extends BaseApiService
{
    protected string $apiName = 'OpenAI';

    protected function getHeaders(): array
    {
        return [
            'Authorization' => 'Bearer ' . config('services.openai.key'),
            'Content-Type' => 'application/json',
        ];
    }

    /**
     * Fetch Soul: Validates the essence of the connection.
     */
    public function fetchSoul(): array
    {
        return $this->initiateFlow('GET', 'https://api.openai.com/v1/models') ?? [];
    }

    /**
     * Stream Heartbeat: A quick rhythm check.
     */
    public function streamHeartbeat(): bool
    {
        try {
            $response = $this->fetchSoul();
            return !empty($response['data']);
        } catch (\Exception $e) {
            return false;
        }
    }

    // Add custom fluent functions like: initiateFlow(), generateSoul(), transcribeRhythm()
}