<?php

namespace App\Http\Controllers;

use Illuminate\Http\JsonResponse;

class DocumentController extends Controller
{
    private array $documents = [
        ['id' => 1, 'name' => 'Master Plan',           'category' => 'strategy',    'path' => 'docs/master_plan.md'],
        ['id' => 2, 'name' => 'MVP Backlog',            'category' => 'planning',    'path' => 'docs/MVP_backlog.md'],
        ['id' => 3, 'name' => 'Akwa Ibom Feasibility', 'category' => 'feasibility', 'path' => 'docs/city_feasibility_akwa_ibom.md'],
        ['id' => 4, 'name' => 'Ibadan Feasibility',    'category' => 'feasibility', 'path' => 'docs/city_feasibility_ibadan.md'],
        ['id' => 5, 'name' => 'Revenue Plan',          'category' => 'finance',     'path' => 'docs/revenue_plan.md'],
        ['id' => 6, 'name' => 'API Documentation',     'category' => 'technical',   'path' => 'docs/api_openapi.yaml'],
        ['id' => 7, 'name' => 'Deployment Guide',      'category' => 'technical',   'path' => 'docs/deployment_guide.md'],
        ['id' => 8, 'name' => 'Mission & Roles',       'category' => 'strategy',    'path' => 'docs/mission_roles.md'],
    ];

    public function index(): JsonResponse
    {
        $basePath = base_path('../..');

        $documents = array_map(function ($doc) use ($basePath) {
            $fullPath = $basePath . '/' . $doc['path'];
            $doc['size'] = file_exists($fullPath)
                ? $this->formatBytes(filesize($fullPath))
                : 'N/A';
            return $doc;
        }, $this->documents);

        return response()->json([
            'data' => $documents,
            'meta' => ['total' => count($documents)],
        ]);
    }

    private function formatBytes(int $bytes): string
    {
        if ($bytes < 1024)       return $bytes . 'B';
        if ($bytes < 1048576)    return round($bytes / 1024, 1) . 'KB';
        return round($bytes / 1048576, 1) . 'MB';
    }
}
