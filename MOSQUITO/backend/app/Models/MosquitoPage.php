<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class MosquitoPage extends Model
{
    protected $fillable = [
        'user_id',
        'title',
        'payload',
    ];

    // Automatically convert the JSON payload to a PHP array and vice-versa
    protected $casts = [
        'payload' => 'array',
    ];

    /**
     * Get the user that owns the page.
     */
    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}