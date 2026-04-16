<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Deliverable extends Model
{
    use HasFactory;

    protected $fillable = [
        'phase_id',
        'title',
        'description',
        'completed',
        'completed_date',
        'notes',
        'document_url',
        'priority',
        'due_date',
        'assigned_to',
    ];

    protected $casts = [
        'completed' => 'boolean',
        'completed_date' => 'datetime',
        'due_date' => 'datetime',
    ];

    public function phase()
    {
        return $this->belongsTo(Phase::class);
    }

    public function assignedUser()
    {
        return $this->belongsTo(User::class, 'assigned_to');
    }
}
