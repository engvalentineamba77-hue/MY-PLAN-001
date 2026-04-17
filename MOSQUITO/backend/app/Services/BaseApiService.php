<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Exception;

abstract class BaseApiService
{
    protected string $apiName;

    /**
     * Iron Shell Resilience: Robust request handling with exponential backoff.
     */
    protected function initiateFlow(string $method, string $url, array $options = [])
    {
        try {
            $response = Http::withHeaders($this->getHeaders())
                ->retry(3, 100) // 3 retries, 100ms base backoff
                ->send($method, $url, $options);

            if ($response->failed()) {
                Log::error("[{$this->apiName}] Flow Broken: " . $response->body());
                throw new Exception("API Connection Failed");
            }

            return $response->json();
        } catch (Exception $e) {
            Log::channel('mosquito')->critical("[{$this->apiName}] Iron Shell Failure: " . $e->getMessage());
            return null;
        }
    }

    abstract protected function getHeaders(): array;
    abstract public function fetchSoul(): array; // Health check / Status fetch
    abstract public function streamHeartbeat(): bool;
}