<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Whisper;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class WhisperSystemTest extends TestCase
{
    use RefreshDatabase;

    public function test_authenticated_user_can_log_activity_and_trigger_a_whisper()
    {
        $user = User::factory()->create();

        Sanctum::actingAs($user);

        foreach (range(1, 3) as $index) {
            $response = $this->postJson('/api/whisper/log', [
                'type' => 'stress',
                'context' => "activity {$index}",
                'metadata' => ['source' => 'unit-test'],
                'severity' => 5,
            ]);

            $response->assertOk();
            $response->assertJson(['message' => 'Activity logged']);
        }

        $this->assertDatabaseHas('whisper_logs', ['user_id' => $user->id, 'type' => 'stress']);
        $this->assertDatabaseCount('whispers', 1);
    }

    public function test_authenticated_user_can_fetch_active_whispers()
    {
        $user = User::factory()->create();

        Whisper::create([
            'user_id' => $user->id,
            'message' => 'Your energy feels heavy. Remember to step back and breathe.',
            'level' => 'soft',
            'pattern_type' => 'stress_pattern',
            'pattern_data' => ['count' => 3],
        ]);

        Sanctum::actingAs($user);

        $response = $this->getJson('/api/whisper/alerts');

        $response->assertOk();
        $response->assertJsonPath('data.0.message', 'Your energy feels heavy. Remember to step back and breathe.');
    }
}
