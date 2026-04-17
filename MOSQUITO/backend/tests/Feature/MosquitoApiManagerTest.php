<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Support\Facades\Http;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class MosquitoApiManagerTest extends TestCase
{
    public function test_mosquito_health_route_returns_service_status()
    {
        putenv('OPENAI_API_KEY=test-openai-key');
        $_ENV['OPENAI_API_KEY'] = 'test-openai-key';
        $_SERVER['OPENAI_API_KEY'] = 'test-openai-key';

        Http::fake([
            'https://api.openai.com/v1/models' => Http::response(['data' => []], 200),
        ]);

        Sanctum::actingAs(User::factory()->make());

        $response = $this->getJson('/api/mosquito/health');

        $response->assertOk();
        $response->assertJsonStructure([
            'services',
            'health',
        ]);
        $response->assertJsonFragment([
            'status' => 'online',
        ]);
    }

    public function test_mosquito_flow_route_executes_service_request()
    {
        putenv('OPENAI_API_KEY=test-openai-key');
        $_ENV['OPENAI_API_KEY'] = 'test-openai-key';
        $_SERVER['OPENAI_API_KEY'] = 'test-openai-key';

        Http::fake([
            'https://api.example.com/mock-endpoint' => Http::response(['result' => 'ok'], 200),
        ]);

        Sanctum::actingAs(User::factory()->make());

        $response = $this->postJson('/api/mosquito/flow', [
            'service' => 'OpenAI',
            'endpoint' => 'https://api.example.com/mock-endpoint',
            'method' => 'post',
            'payload' => ['message' => 'ping'],
        ]);

        $response->assertOk();
        $response->assertJson([
            'status' => 'success',
            'http_status' => 200,
            'body' => ['result' => 'ok'],
        ]);
    }

    public function test_mosquito_flow_route_resolves_relative_endpoint_against_service_base_url()
    {
        putenv('OPENAI_API_KEY=test-openai-key');
        $_ENV['OPENAI_API_KEY'] = 'test-openai-key';
        $_SERVER['OPENAI_API_KEY'] = 'test-openai-key';

        Http::fake([
            'https://api.openai.com/v1/mock-endpoint' => Http::response(['result' => 'ok'], 200),
        ]);

        Sanctum::actingAs(User::factory()->make());

        $response = $this->postJson('/api/mosquito/flow', [
            'service' => 'OpenAI',
            'endpoint' => '/v1/mock-endpoint',
            'method' => 'post',
            'payload' => ['message' => 'ping'],
        ]);

        $response->assertOk();
        $response->assertJson([
            'status' => 'success',
            'http_status' => 200,
            'body' => ['result' => 'ok'],
        ]);
    }
}
