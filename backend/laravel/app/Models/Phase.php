<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Phase extends Model
{
    use HasFactory;

    protected $fillable = [
        'name',
        'description',
        'order',
        'status',
        'start_date',
        'end_date',
        'go_criteria',
        'no_go_criteria',
        'risks',
        'mitigations',
    ];

    protected $casts = [
        'start_date' => 'date',
        'end_date' => 'date',
    ];

    public function deliverables()
    {
        return $this->hasMany(Deliverable::class);
    }
}
