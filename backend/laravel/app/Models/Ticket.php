<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Ticket extends Model
{
    use HasFactory;

    protected $fillable = [
        'event_id',
        'user_id',
        'quantity',
        'total_price',
        'status',
        'payment_reference',
        'purchase_date',
        'qr_code',
        'checked_in',
        'check_in_time',
        'notes',
    ];

    protected $casts = [
        'purchase_date' => 'datetime',
        'check_in_time' => 'datetime',
        'checked_in' => 'boolean',
    ];

    public function event()
    {
        return $this->belongsTo(Event::class);
    }

    public function user()
    {
        return $this->belongsTo(User::class);
    }
}
