<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Event extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'description',
        'venue_id',
        'organizer_id',
        'start_time',
        'end_time',
        'city',
        'ticket_price',
        'max_attendees',
        'current_attendees',
        'status',
        'image_url',
        'talent_ids',
        'requirements',
        'featured',
        'revenue',
        'costs',
    ];

    protected $casts = [
        'start_time' => 'datetime',
        'end_time' => 'datetime',
        'ticket_price' => 'decimal:2',
        'revenue' => 'decimal:2',
        'costs' => 'decimal:2',
        'max_attendees' => 'integer',
        'current_attendees' => 'integer',
        'featured' => 'boolean',
        'talent_ids' => 'array',
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
    ];

    public function venue()
    {
        return $this->belongsTo(Venue::class);
    }

    public function organizer()
    {
        return $this->belongsTo(User::class, 'organizer_id');
    }

    public function tickets()
    {
        return $this->hasMany(Ticket::class);
    }

    public function talents()
    {
        return $this->belongsToMany(Talent::class, 'event_talents');
    }

    public function getProfitAttribute()
    {
        return $this->revenue - $this->costs;
    }

    public function getAvailableTicketsAttribute()
    {
        return $this->max_attendees - $this->current_attendees;
    }

    public function getFormattedTicketPriceAttribute()
    {
        return $this->ticket_price ? 'NGN ' . number_format($this->ticket_price, 2) : 'Free';
    }

    public function scopeUpcoming($query)
    {
        return $query->where('status', 'upcoming')
                    ->where('start_time', '>', now());
    }

    public function scopeFeatured($query)
    {
        return $query->where('featured', true);
    }

    public function scopeByCity($query, $city)
    {
        return $query->where('city', $city);
    }

    public function scopeSearch($query, $term)
    {
        return $query->where('title', 'like', "%{$term}%")
                    ->orWhere('description', 'like', "%{$term}%");
    }

    public function canBookTickets($quantity = 1)
    {
        return $this->available_tickets >= $quantity && $this->status === 'upcoming';
    }
}
