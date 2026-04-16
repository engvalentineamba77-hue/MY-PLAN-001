<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Venue extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'address',
        'city',
        'capacity',
        'facilities',
        'contact_info',
        'rental_rate_per_hour',
        'amenities',
        'active',
        'description',
        'image_url',
        'latitude',
        'longitude',
    ];

    protected $casts = [
        'capacity'             => 'integer',
        'rental_rate_per_hour' => 'decimal:2',
        'active'               => 'boolean',
        'latitude'             => 'decimal:8',
        'longitude'            => 'decimal:8',
        'facilities'           => 'array',
        'amenities'            => 'array',
    ];

    public function events()
    {
        return $this->hasMany(Event::class);
    }
}
