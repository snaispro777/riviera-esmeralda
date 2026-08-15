<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\SoftDeletes;

class Tour extends Model
{
    use SoftDeletes;
    protected $fillable = [
        'date',
        'duration',
        'departure_time',
        'arrival_time',
        'driver_id',
        'guider_id',
    ];

    public function driver(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'driver_id');
    }

    public function guider(): BelongsTo
    {
        return $this->belongsTo(Employee::class, 'guider_id');
    }
    public function reservations()
    {
        return $this->hasMany(Reservation::class);
    }

    public function reservedSeats()
    {
        return $this->hasManyThrough(ReservedSeat::class, Reservation::class);
    }
}
