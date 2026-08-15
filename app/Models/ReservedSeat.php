<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class ReservedSeat extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'seat_number',
        'floor_number',
        'reservation_id',
        'tour_id',
    ];

    protected $casts = [
        'seat_number' => 'integer',
        'floor_number' => 'integer',
        'reservation_id' => 'integer',
        'tour_id' => 'integer',
    ];

    public function reservation()
    {
        return $this->belongsTo(Reservation::class);
    }

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }
}
