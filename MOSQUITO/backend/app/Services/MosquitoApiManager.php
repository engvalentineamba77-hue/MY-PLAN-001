<?php

namespace App\Services;

use App\Models\MosquitoPage;
use Illuminate\Database\Eloquent\Collection;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\DB;

class MosquitoApiManager
{
    public function getServices(): array
    {
        return [
            'mosquito' => [
                'status' => 'ready',
                'endpoint' => '/api/mosquito/health',
            ],
        ];
    }

    public function checkAllVibes(): array
    {
        return [
            'system' => 'healthy',
            'latency' => 'low',
            'timestamp' => now()->toIso8601String(),
        ];
    }

    public function storeData(array $data, int $userId): MosquitoPage
    {
        Log::info('Saving new Mosquito page: ' . $data['title'] . ' for user: ' . $userId);
        
        return DB::transaction(function () use ($data, $userId) {
            $data['user_id'] = $userId;
            return MosquitoPage::create($data);
        });
    }

    public function updateData($id, array $data, int $userId): ?MosquitoPage
    {
        $page = MosquitoPage::where('id', $id)->where('user_id', $userId)->firstOrFail();

        return DB::transaction(function () use ($page, $data) {
            $page->update($data);
            return $page;
        });
    }

    public function retrieveData($id, int $userId): ?MosquitoPage
    {
        return MosquitoPage::where('id', $id)->where('user_id', $userId)->first();
    }

    public function deleteData($id, int $userId): bool
    {
        $page = MosquitoPage::where('id', $id)->where('user_id', $userId)->first();
        
        if ($page) {
            return (bool) $page->delete();
        }
        
        return false;
    }

    public function cloneData(int $id, int $sourceUserId, int $targetUserId): ?MosquitoPage
    {
        $original = $this->retrieveData($id, $sourceUserId);
        
        if (!$original) return null;

        return DB::transaction(function () use ($original, $targetUserId) {
            $clone = $original->replicate();
            $clone->user_id = $targetUserId;
            $clone->save();
            return $clone;
        });
    }

    public function listAll(int $userId): Collection
    {
        return MosquitoPage::where('user_id', $userId)
            ->select('id', 'title', 'created_at')
            ->latest()
            ->get();
    }
}