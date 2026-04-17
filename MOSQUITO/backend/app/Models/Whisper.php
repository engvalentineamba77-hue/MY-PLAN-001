<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Whisper extends Model
{
    use HasFactory;

    const LEVEL_SOFT = 'soft';
    const LEVEL_MEDIUM = 'medium';
    const LEVEL_URGENT = 'urgent';

    /**
     * The attributes that are mass assignable.
     *
     * @var array<int, string>
     */
    protected $fillable = [
        'user_id',
        'message',
        'level',
        'pattern_type',
        'pattern_data',
        'read',
        'acknowledged',
        'triggered_at',
        'expires_at',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'pattern_data' => 'array',
        'read' => 'boolean',
        'acknowledged' => 'boolean',
        'triggered_at' => 'datetime',
        'expires_at' => 'datetime',
    ];

    /**
     * Get the user that received this whisper.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Scope a query to only include unread whispers.
     */
    public function scopeUnread($query)
    {
        return $query->where('read', false);
    }

    /**
     * Scope a query to only include active (not expired) whispers.
     */
    public function scopeActive($query)
    {
        return $query->where(function ($q) {
            $q->whereNull('expires_at')
              ->orWhere('expires_at', '>', now());
        });
    }
}
