<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class ElectronicTicket extends Model
{
    use SoftDeletes;
    protected $fillable = [
        'reservation_id',
        'series',
        'number',
        'total_amount',
        'issued_at',
        'status',
    ];

    protected $casts = [
        'issued_at' => 'datetime',
        'total_amount' => 'float',
    ];

    public function reservation(): BelongsTo
    {
        return $this->belongsTo(Reservation::class);
    }
}
