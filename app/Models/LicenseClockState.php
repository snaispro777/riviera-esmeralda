<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class LicenseClockState extends Model
{
    use HasFactory;

    protected $fillable = [
        'installation_id',
        'last_trusted_time',
    ];

    protected $casts = [
        'last_trusted_time' => 'datetime',
    ];
}
