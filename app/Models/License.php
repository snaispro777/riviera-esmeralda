<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class License extends Model
{
    use HasFactory;

    protected $fillable = [
        'installation_id',
        'license_id',
        'client_id',
        'sequence',
        'issued_at',
        'starts_at',
        'expires_at',
        'license_code',
        'activated_at',
        'last_validated_at',
        'status',
    ];

    protected $casts = [
        'sequence' => 'integer',
        'issued_at' => 'datetime',
        'starts_at' => 'datetime',
        'expires_at' => 'datetime',
        'activated_at' => 'datetime',
        'last_validated_at' => 'datetime',
    ];
}
