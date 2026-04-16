<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Sponsor extends Model
{
    use HasFactory;

    protected $fillable = [
        'company_name',
        'contact_email',
        'contact_phone',
        'sponsorship_level',
        'logo_url',
        'website',
        'description',
        'sponsorship_amount',
        'active',
        'contract_start',
        'contract_end',
        'benefits',
    ];

    protected $casts = [
        'sponsorship_amount' => 'decimal:2',
        'active' => 'boolean',
        'contract_start' => 'datetime',
        'contract_end' => 'datetime',
        'benefits' => 'array',
    ];
}
