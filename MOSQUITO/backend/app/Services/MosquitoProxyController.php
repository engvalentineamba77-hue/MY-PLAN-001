<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\MosquitoPage;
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
            'payload.theme' => 'required|string',
            'payload.components' => 'required|array',
            'payload.settings' => 'required|array',
        ], [
            'payload.theme.required' => 'The page theme is missing from the payload.',
            'payload.components.required' => 'No components were provided in the page payload.',
            'payload.settings.required' => 'The settings configuration is required for the payload.',
        ]);

        try {
            $saved = $this->manager->storeData($data, $request->user()->id);
            return response()->json(['status' => 'success', 'data' => $saved], 201);
        } catch (\Exception $e) {
            Log::error("Save failed: " . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Failed to save page'], 500);
        }
    }

    public function updatePage(Request $request, $id)
    {
        $page = MosquitoPage::findOrFail($id);

        // Authorize using the MosquitoPagePolicy
        $this->authorize('update', $page);

        $data = $request->validate([
            'title' => 'sometimes|string|max:255',
            'payload' => 'sometimes|array',
            'payload.theme' => 'required_with:payload|string',
            'payload.components' => 'required_with:payload|array',
            'payload.settings' => 'required_with:payload|array',
        ], [
            'payload.theme.required_with' => 'The theme is required when updating the payload.',
        ]);

        try {
            $updated = $this->manager->updateData($id, $data, $request->user()->id);
            return response()->json(['status' => 'success', 'data' => $updated]);
        } catch (\Exception $e) {
            Log::error("Update failed: " . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Failed to update page'], 500);
        }
    }

    public function loadPage(Request $request, $id)
    {
        $page = $this->manager->retrieveData($id, $request->user()->id);

        if (!$page) {
            return response()->json(['status' => 'error', 'message' => "Page ID {$id} not found or access denied"], 404);
        }

        return response()->json(['status' => 'success', 'page' => $page]);
    }

    public function listPages(Request $request)
    {
        return response()->json([
            'status' => 'success', 
            'pages' => $this->manager->listAll($request->user()->id)
        ]);
    }

    public function destroyPage(Request $request, $id)
    {
        $deleted = $this->manager->deleteData($id, $request->user()->id);
        
        return $deleted 
            ? response()->json(['status' => 'success', 'message' => 'Page deleted'])
            : response()->json(['status' => 'error', 'message' => 'Unauthorized or not found'], 403);
    }

    public function clonePage(Request $request, $id)
    {
        $request->validate([
            'target_user_id' => 'required|exists:users,id'
        ]);

        try {
            $clone = $this->manager->cloneData($id, $request->user()->id, $request->target_user_id);
            if (!$clone) {
                return response()->json(['status' => 'error', 'message' => 'Original page not found or access denied'], 404);
            }
            return response()->json(['status' => 'success', 'data' => $clone], 201);
        } catch (\Exception $e) {
            Log::error("Clone failed: " . $e->getMessage());
            return response()->json(['status' => 'error', 'message' => 'Failed to clone page'], 500);
        }
    }
}