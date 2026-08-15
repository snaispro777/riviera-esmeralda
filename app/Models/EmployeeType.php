<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class EmployeeType extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'id',
        'name',
    ];

    public static function ensureDefaultTypesExist(): void
    {
        if (static::count() === 0) {
            static::insert([
                ['id' => 1, 'name' => 'GUÍA'],
                ['id' => 2, 'name' => 'CHOFER'],
                ['id' => 3, 'name' => 'VENDEDOR'],
            ]);
        }
    }
}
