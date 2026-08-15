<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CompanySetting extends Model
{
    protected $fillable = [
        'name',
        'business_name',
        'ruc',
        'owner_name',
        'business_type',
        'address',
        'phone',
        'secondary_phone',
        'email',
        'receipt_policies',
    ];

    public static function getSettings(): self
    {
        $setting = self::first();

        if (!$setting) {
            $setting = self::create([
                'name' => 'RIVIERA ESMERALDA TOUR',
                'business_name' => 'RIVIERA ESMERALDA S.A.C.',
                'ruc' => '20601234567',
                'owner_name' => 'William Daikat Shaatu',
                'business_type' => 'Servicios Turísticos y Transporte',
                'address' => 'Av. Principal S/N, Tacna - Perú',
                'phone' => '(+51) 929 284 153',
                'secondary_phone' => '(052) 42-1234',
                'email' => '',
                'receipt_policies' => "- Presentar DNI físico al abordar el bus.\n- Presentarse 15 minutos antes de la salida.\n- En caso de inasistencia (No Show) no aplica devolución de importe.",
            ]);
        }

        return $setting;
    }
}
