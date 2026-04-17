<?php

namespace App\Http\Controllers;

use App\Models\Comment;
use App\Models\Like;
use App\Models\Story;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class StoryController extends Controller
{
    public function index(Request $request)
    {
        return Story::with('user')
            ->where('is_public', true)
            ->orderBy('created_at', 'desc')
            ->paginate(16);
    }

    public function store(Request $request)
    {
        $request->validate([
            'title' => 'required|string|max:255',
            'body' => 'required|string',
            'image_url' => 'nullable|url',
            'voice_url' => 'nullable|url',
            'language' => 'nullable|string|max:5',
            'tags' => 'nullable|array',
            'tags.*' => 'string|max:50',
            'is_public' => 'nullable|boolean',
        ]);

        $story = Story::create([
            'user_id' => $request->user()->id,
            'title' => $request->title,
            'body' => $request->body,
            'image_url' => $request->image_url,
            'voice_url' => $request->voice_url,
            'language' => $request->language ?? 'en',
            'tags' => $request->tags,
            'is_public' => $request->is_public ?? true,
        ]);

        return response()->json($story, 201);
    }

    public function show(Story $story)
    {
        return $story->load(['user', 'comments.user']);
    }

    public function like(Request $request, Story $story)
    {
        $user = $request->user();

        $like = Like::firstOrCreate([
            'user_id' => $user->id,
            'story_id' => $story->id,
            'type' => 'like',
        ]);

        if ($like->wasRecentlyCreated) {
            $story->increment('likes_count');
        }

        return response()->json(['message' => 'Story liked', 'likes_count' => $story->likes_count]);
    }

    public function comment(Request $request, Story $story)
    {
        $request->validate([
            'body' => 'required|string',
        ]);

        $comment = Comment::create([
            'user_id' => $request->user()->id,
            'story_id' => $story->id,
            'body' => $request->body,
        ]);

        $story->increment('comments_count');

        return response()->json(['message' => 'Comment added', 'comment' => $comment], 201);
    }

    /**
     * Get the current Daily Whisper story
     */
    public function dailyWhisper()
    {
        return Story::where('is_daily_whisper', true)
            ->latest('updated_at')
            ->first() ?? Story::latest()->first();
    }

    /**
     * Continue an existing story with user added content
     */
    public function continueStory(Request $request, Story $story)
    {
        $request->validate([
            'body' => 'required|string|min:50',
        ]);

        $continuedStory = Story::create([
            'user_id' => $request->user()->id,
            'parent_story_id' => $story->id,
            'title' => 'Continuation: ' . $story->title,
            'body' => $request->body,
            'category' => $story->category,
            'is_ai_generated' => false,
            'is_public' => true,
            'published_at' => now(),
        ]);

        // Record engagement
        \App\Models\StoryEngagement::create([
            'story_id' => $story->id,
            'user_id' => $request->user()->id,
            'type' => 'continue',
            'content' => $continuedStory->id,
        ]);

        return response()->json([
            'message' => 'Story continued successfully',
            'story' => $continuedStory
        ], 201);
    }
}
