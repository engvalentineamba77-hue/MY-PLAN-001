<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\MosquitoApiManager;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;

/**
 * The Grand Gateway: Exclusive entrance for Mobile and Web clients.
 */
class MosquitoProxyController extends Controller
{
    public function __construct(
        protected MosquitoApiManager $manager
    ) {}

    /**
     * Unified Health Endpoint for the Mobile App.
     * Verifies the core link to the database (phpMyAdmin source).
     */
    public function heartbeat()
    {
        $vibes = $this->manager->checkAllVibes();

        $dbStatus = 'disconnected';
        $dbName = 'unknown';

        try {
            DB::connection()->getPdo();
            $dbName = DB::connection()->getDatabaseName();
            $dbStatus = 'connected';
        } catch (\Exception $e) {
            $dbStatus = 'error: ' . $e->getMessage();
        }

        return response()->json([
            'insignia' => 'MOSQUITO-v1',
            'status' => 'operational',
            'link_check' => [
                'database' => $dbStatus,
                'active_db' => $dbName,
                'phpmyadmin_ready' => true
            ],
            'ecosystem' => $vibes
        ]);
    }

    public function savePage(Request $request)
    {
        $data = $request->validate([
            'title' => 'required|string|max:255',
            'payload' => 'required|array',
        ]);

        try {
            $saved = $this->manager->storeData($data, $request->user()->id);
            return response()->json(['status' => 'success', 'data' => $saved], 201);
        } catch (\Exception $e) {
            Log::error("Save failed: " . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Failed to save page'], 500);
        }
    }

    public function loadPage($id)
    {
        $page = $this->manager->retrieveData($id);

        if (!$page) {
            return response()->json(['status' => 'error', 'message' => "Page ID {$id} not found"], 404);
        }

        return response()->json(['status' => 'success', 'page' => $page]);
    }

    public function listPages()
    {
        return response()->json(['status' => 'success', 'pages' => $this->manager->listAll()]);
    }

    public function destroyPage(Request $request, $id)
    {
        try {
            $deleted = $this->manager->deleteData($id, $request->user()->id);

            if (!$deleted) {
                return response()->json([
                    'status' => 'error',
                    'message' => 'Page not found or unauthorized'
                ], 404);
            }

            return response()->json(['status' => 'success', 'message' => 'Page deleted successfully']);
        } catch (\Exception $e) {
            Log::error("Delete failed: " . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Failed to delete page'], 500);
        }
    }
}