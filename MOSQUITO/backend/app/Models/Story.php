<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Story extends Model
{
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'parent_story_id',
        'title',
        'body',
        'insight',
        'category',
        'language',
        'image_url',
        'voice_url',
        'tags',
        'is_ai_generated',
        'is_public',
        'is_daily_whisper',
        'published_at',
        'views_count',
        'likes_count',
        'comments_count',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'tags' => 'array',
        'is_ai_generated' => 'boolean',
        'is_public' => 'boolean',
        'is_daily_whisper' => 'boolean',
        'published_at' => 'datetime',
    ];

    /**
     * Get the user that owns the story.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the comments for the story.
     */
    public function comments(): HasMany
    {
        return $this->hasMany(Comment::class);
    }

    /**
     * Get the likes for the story.
     */
    public function likes(): HasMany
    {
        return $this->hasMany(Like::class);
    }

    /**
     * Get the parent story that this story continues.
     */
    public function parentStory(): BelongsTo
    {
        return $this->belongsTo(Story::class, 'parent_story_id');
    }

    /**
     * Get the stories that continue this story.
     */
    public function continuations(): HasMany
    {
        return $this->hasMany(Story::class, 'parent_story_id');
    }

    /**
     * Get the story engagement records.
     */
    public function engagement(): HasMany
    {
        return $this->hasMany(StoryEngagement::class);
    }

    /**
     * Get the story translations.
     */
    public function translations(): HasMany
    {
        return $this->hasMany(StoryTranslation::class);
    }

    /**
     * Get the story audio recordings.
     */
    public function audio(): HasMany
    {
        return $this->hasMany(StoryAudio::class);
    }
}
