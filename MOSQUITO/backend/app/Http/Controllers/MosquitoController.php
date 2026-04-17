<?php

namespace App\Http\Controllers;

use Exception;
use Illuminate\Http\Request;
use App\Services\MosquitoApiManager;

class MosquitoController extends Controller
{
    protected MosquitoApiManager $manager;

    public function __construct(MosquitoApiManager $manager)
    {
        $this->manager = $manager;
    }

    public function health(Request $request)
    {
        return response()->json([
            'services' => $this->manager->getServices(),
            'health' => $this->manager->checkAllVibes(),
        ]);
    }

    public function flow(Request $request)
    {
        $data = $request->validate([
            'service' => 'required|string',
            'endpoint' => 'required|string',
            'method' => 'sometimes|string|in:get,post,put,patch,delete',
            'payload' => 'sometimes|array',
            'options' => 'sometimes|array',
        ]);

        try {
            $method = strtolower($data['method'] ?? 'post');

            $response = $this->manager
                ->initiateFlow($data['service'])
                ->withEndpoint($data['endpoint'])
                ->withPayload($data['payload'] ?? [])
                ->withOptions($data['options'] ?? [])
                ->execute($method);

            return response()->json([
                'status' => $response->successful() ? 'success' : 'error',
                'http_status' => $response->status(),
                'body' => $response->json() ?: $response->body(),
            ], $response->status());
        } catch (Exception $e) {
            return response()->json([
                'status' => 'error',
                'message' => $e->getMessage(),
            ], 422);
        }
    }
}
