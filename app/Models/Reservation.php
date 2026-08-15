<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Reservation extends Model
{
    use SoftDeletes;
    protected $fillable = [
        'customer_first_name',
        'customer_last_name',
        'customer_dni',
        'customer_phone',
        'description',
        'tour_id',
        'seller_id',
        'color_group',
        'total_selling_price',
    ];

    public function tour()
    {
        return $this->belongsTo(Tour::class);
    }

    public function seller()
    {
        return $this->belongsTo(Employee::class, 'seller_id');
    }


    public function reservedSeats()
    {
        return $this->hasMany(ReservedSeat::class);
    }

    public function reservationItems()
    {
        return $this->hasMany(ReservationItem::class);
    }

    public function electronicTicket()
    {
        return $this->hasOne(ElectronicTicket::class);
    }
}
