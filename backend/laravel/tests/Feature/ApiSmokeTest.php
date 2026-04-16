<?php

namespace Tests\Feature;

use Tests\TestCase;

class ApiSmokeTest extends TestCase
{
    public function test_api_health_endpoint_responds_successfully(): void
    {
        $response = $this->getJson('/api/v1/test');

        $response->assertStatus(200)
                 ->assertJson(["status" => "success", "message" => "API is working!"]);
    }
}
