<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Talent extends Model
{
    use HasFactory;

    protected $table = 'talents';

    protected $fillable = [
        'user_id',
        'stage_name',
        'category',
        'bio',
        'phone',
        'social_links',
        'booking_rate',
        'availability',
        'verified',
        'youtube_url',
        'instagram_url',
        'twitter_url',
        'followers_count',
        'rating',
        'events_count',
    ];

    protected $casts = [
        'social_links'    => 'array',
        'availability'    => 'array',
        'booking_rate'    => 'decimal:2',
        'rating'          => 'decimal:2',
        'verified'        => 'boolean',
        'followers_count' => 'integer',
        'events_count'    => 'integer',
        'created_at'      => 'datetime',
        'updated_at'      => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function events()
    {
        return $this->belongsToMany(Event::class, 'event_talents');
    }

    public function getCategoryLabelAttribute()
    {
        return ucfirst(str_replace('_', ' ', $this->category));
    }

    public function scopeByCategory($query, $category)
    {
        return $query->where('category', $category);
    }

    public function scopeSearch($query, $term)
    {
        return $query->where('stage_name', 'like', "%{$term}%")
                    ->orWhere('bio', 'like', "%{$term}%");
    }
}
