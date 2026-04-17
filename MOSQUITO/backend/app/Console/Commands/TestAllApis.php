<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Services\MosquitoApiManager;
use App\Services\OpenAIService;
use Illuminate\Support\Facades\Http;

/**
 * 🦟 MOSQUITO TEST ALL APIS COMMAND
 * Iron Shell Resilience + Golden Connect Vibe
 */
class TestAllApis extends Command
{
    protected $signature = 'mosquito:test-apis';
    protected $description = 'Tests all MOSQUITO API integrations with golden visual feedback';

    public function handle(MosquitoApiManager $manager, OpenAIService $openai)
    {
        $this->info("═══════════════════════════════════════════════════════════");
        $this->info("  🦟 MOSQUITO API INTEGRATION TEST");
        $this->info("     IRON SHELL / GOLDEN CONNECT");
        $this->info("═══════════════════════════════════════════════════════════");
        $this->line("");

        $results = [];

        // ═══════════════════════════════════════════════════
        // TEST: Mosquito System Health
        // ═══════════════════════════════════════════════════
        $this->testApi('Mosquito System', function() use ($manager) {
            $status = $manager->checkAllVibes();
            return isset($status['system']) && $status['system'] === 'healthy';
        }, $results);

        // ═══════════════════════════════════════════════════
        // TEST: Database Connection
        // ═══════════════════════════════════════════════════
        $this->testApi('MySQL Database', function() {
            try {
                \DB::connection()->getPdo();
                return true;
            } catch (\Exception $e) {
                return false;
            }
        }, $results);

        // ═══════════════════════════════════════════════════
        // TEST: Redis Cache
        // ═══════════════════════════════════════════════════
        $this->testApi('Redis Cache', function() {
            try {
                \Illuminate\Support\Facades\Redis::connection()->ping();
                return true;
            } catch (\Exception $e) {
                return false;
            }
        }, $results);

        // ═══════════════════════════════════════════════════
        // TEST: OpenAI Service
        // ═══════════════════════════════════════════════════
        $this->testApi('OpenAI', function() use ($openai) {
            // Skip if no API key configured
            if (empty(config('services.openai.key'))) {
                $this->line("  ⚠️  OPENAI_API_KEY not configured - skipping");
                return null; // Will be marked as skipped
            }
            return $openai->streamHeartbeat();
        }, $results);

        // ═══════════════════════════════════════════════════
        // TEST: Mosquito Health Endpoint
        // ═══════════════════════════════════════════════════
        $this->testApi('Health Endpoint', function() {
            try {
                $response = Http::get('http://127.0.0.1:8000/api/mosquito/health');
                return $response->successful();
            } catch (\Exception $e) {
                return false;
            }
        }, $results);

        // ═══════════════════════════════════════════════════
        // FINAL REPORT
        // ═══════════════════════════════════════════════════
        $this->line("");
        $this->info("═══════════════════════════════════════════════════════════");
        $this->info("  📋 INTEGRATION REPORT");
        $this->info("═══════════════════════════════════════════════════════════");

        $passed = array_filter($results, fn($r) => $r['status'] === 'passed');
        $failed = array_filter($results, fn($r) => $r['status'] === 'failed');

        $this->line("  ✅ PASSED: " . count($passed));
        $this->line("  ❌ FAILED: " . count($failed));
        $this->line("");

        if (count($failed) > 0) {
            foreach ($failed as $name => $result) {
                $this->error("  ⚠️  $name: " . ($result['error'] ?? 'Unknown error'));
            }
            $this->line("");
            $this->warn("  System requires attention. Golden Connect incomplete.");
        } else {
            $this->info("  🎉 All systems operational. Golden Connect: COMPLETE");
        }

        $this->line("");
        return count($failed) > 0 ? 1 : 0;
    }

    /**
     * Test a single API with visual feedback.
     */
    protected function testApi(string $name, callable $test, array &$results): void
    {
        $this->line("  Testing $name...");

        try {
            $result = $test();

            // Handle skipped tests
            if ($result === null) {
                $results[$name] = ['status' => 'skipped'];
                $this->output->write("\r");
                $this->warn("  ⚠️  $name: NOT CONFIGURED");
            } elseif ($result) {
                $results[$name] = ['status' => 'passed'];
                $this->output->write("\r");
                $this->info("  ✅ $name: OPERATIONAL");
            } else {
                $results[$name] = ['status' => 'failed', 'error' => 'Returned false'];
                $this->output->write("\r");
                $this->error("  ❌ $name: FAILED");
            }
        } catch (\Exception $e) {
            $results[$name] = ['status' => 'failed', 'error' => $e->getMessage()];
            $this->output->write("\r");
            $this->error("  ❌ $name: EXCEPTION - " . $e->getMessage());
        }

        $this->line("");
    }
}