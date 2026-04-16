<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class LogController extends Controller
{
    /**
     * Get all system logs
     */
    public function index(Request $request): JsonResponse
    {
        try {
            $level = $request->get('level');
            $limit = $request->get('limit', 100);
            
            // Get logs from Laravel log file
            $logFile = storage_path('logs/laravel.log');
            $logs = [];
            
            if (file_exists($logFile)) {
                $content = file_get_contents($logFile);
                $lines = array_reverse(explode("\n", $content));
                
                foreach ($lines as $line) {
                    if (empty(trim($line))) continue;
                    
                    // Parse log entry
                    if (preg_match('/^\[(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2})\] (.+)\.(.+): (.+)/', $line, $matches)) {
                        $logEntry = [
                            'timestamp' => $matches[1],
                            'environment' => $matches[2],
                            'level' => $matches[3],
                            'message' => $matches[4],
                            'raw' => $line
                        ];
                        
                        if (!$level || strtolower($logEntry['level']) === strtolower($level)) {
                            $logs[] = $logEntry;
                        }
                        
                        if (count($logs) >= $limit) break;
                    }
                }
            }
            
            return response()->json([
                'success' => true,
                'data' => $logs,
                'total' => count($logs)
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error fetching logs: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch logs'
            ], 500);
        }
    }
    
    /**
     * Clear system logs
     */
    public function clear(): JsonResponse
    {
        try {
            $logFile = storage_path('logs/laravel.log');
            if (file_exists($logFile)) {
                file_put_contents($logFile, '');
            }
            
            Log::info('Logs cleared by user');
            
            return response()->json([
                'success' => true,
                'message' => 'Logs cleared successfully'
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error clearing logs: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to clear logs'
            ], 500);
        }
    }
    
    /**
     * Get system statistics
     */
    public function stats(): JsonResponse
    {
        try {
            $stats = [
                'users' => DB::table('users')->count(),
                'talents' => DB::table('talents')->count(),
                'events' => DB::table('events')->count(),
                'sponsors' => DB::table('sponsors')->count(),
                'phases' => DB::table('phases')->count(),
                'memory_usage' => memory_get_usage(true),
                'peak_memory' => memory_get_peak_usage(true),
                'uptime' => $this->getUptime(),
                'disk_usage' => $this->getDiskUsage(),
                'php_version' => PHP_VERSION,
                'laravel_version' => app()->version(),
            ];
            
            return response()->json([
                'success' => true,
                'data' => $stats
            ]);
            
        } catch (\Exception $e) {
            Log::error('Error fetching system stats: ' . $e->getMessage());
            return response()->json([
                'success' => false,
                'message' => 'Failed to fetch system stats'
            ], 500);
        }
    }
    
    /**
     * Get system uptime
     */
    private function getUptime(): array
    {
        $uptime = shell_exec('uptime 2>/dev/null') ?: 'N/A';
        return [
            'uptime' => trim($uptime),
            'timestamp' => now()->toISOString()
        ];
    }
    
    /**
     * Get disk usage
     */
    private function getDiskUsage(): array
    {
        $total = disk_total_space('/');
        $free = disk_free_space('/');
        $used = $total - $free;
        
        return [
            'total' => $this->formatBytes($total),
            'free' => $this->formatBytes($free),
            'used' => $this->formatBytes($used),
            'percentage' => $total > 0 ? round(($used / $total) * 100, 2) : 0
        ];
    }
    
    /**
     * Format bytes to human readable format
     */
    private function formatBytes($bytes, $precision = 2): string
    {
        $units = ['B', 'KB', 'MB', 'GB', 'TB'];
        
        for ($i = 0; $bytes > 1024 && $i < count($units) - 1; $i++) {
            $bytes /= 1024;
        }
        
        return round($bytes, $precision) . ' ' . $units[$i];
    }
}
