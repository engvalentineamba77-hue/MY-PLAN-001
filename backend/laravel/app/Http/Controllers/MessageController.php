<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;

class MessageController extends Controller
{
    /** Get conversation list for the authenticated user */
    public function conversations(Request $request): JsonResponse
    {
        $userId = $request->user()->id;

        $conversations = DB::table('messages')
            ->join('users as other', function ($join) use ($userId) {
                $join->on(function ($q) use ($userId) {
                    $q->where('messages.sender_id', $userId)
                      ->whereColumn('other.id', 'messages.receiver_id');
                })->orOn(function ($q) use ($userId) {
                    $q->where('messages.receiver_id', $userId)
                      ->whereColumn('other.id', 'messages.sender_id');
                });
            })
            ->select(
                'other.id as user_id',
                'other.name as user_name',
                DB::raw('MAX(messages.created_at) as last_message_at'),
                DB::raw('SUM(CASE WHEN messages.receiver_id = ' . $userId . ' AND messages.read = 0 THEN 1 ELSE 0 END) as unread_count')
            )
            ->where(function ($q) use ($userId) {
                $q->where('messages.sender_id', $userId)
                  ->orWhere('messages.receiver_id', $userId);
            })
            ->groupBy('other.id', 'other.name')
            ->orderBy('last_message_at', 'desc')
            ->get();

        return response()->json(['data' => $conversations]);
    }

    /** Get messages between authenticated user and another user */
    public function thread(Request $request, int $userId): JsonResponse
    {
        $myId = $request->user()->id;

        $messages = DB::table('messages')
            ->join('users as sender', 'messages.sender_id', '=', 'sender.id')
            ->select('messages.*', 'sender.name as sender_name')
            ->where(function ($q) use ($myId, $userId) {
                $q->where('messages.sender_id', $myId)->where('messages.receiver_id', $userId);
            })
            ->orWhere(function ($q) use ($myId, $userId) {
                $q->where('messages.sender_id', $userId)->where('messages.receiver_id', $myId);
            })
            ->orderBy('messages.created_at', 'asc')
            ->get();

        // Mark received messages as read
        DB::table('messages')
            ->where('sender_id', $userId)
            ->where('receiver_id', $myId)
            ->where('read', false)
            ->update(['read' => true, 'read_at' => now()]);

        return response()->json(['data' => $messages]);
    }

    public function send(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'receiver_id' => 'required|exists:users,id',
            'content'     => 'required|string|max:2000',
            'type'        => 'in:text,image,file',
        ]);

        if ($validated['receiver_id'] == $request->user()->id) {
            return response()->json(['message' => 'Cannot message yourself'], 422);
        }

        $id = DB::table('messages')->insertGetId([
            'sender_id'   => $request->user()->id,
            'receiver_id' => $validated['receiver_id'],
            'content'     => $validated['content'],
            'type'        => $validated['type'] ?? 'text',
            'read'        => false,
            'created_at'  => now(),
            'updated_at'  => now(),
        ]);

        return response()->json(DB::table('messages')->find($id), 201);
    }

    public function unreadCount(Request $request): JsonResponse
    {
        $count = DB::table('messages')
            ->where('receiver_id', $request->user()->id)
            ->where('read', false)
            ->count();

        return response()->json(['unread_count' => $count]);
    }
}
