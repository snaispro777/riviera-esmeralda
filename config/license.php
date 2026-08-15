<?php

return [
    /*
    |--------------------------------------------------------------------------
    | Software License Control Configuration
    |--------------------------------------------------------------------------
    |
    | Configuration settings for local monthly license validation (LIC1).
    |
    */

    'client_id' => env('LICENSE_CLIENT_ID', 'CAPSUR-001'),

    'public_key_path' => env('LICENSE_PUBLIC_KEY_PATH', 'storage/app/license/public.pem'),

    'contact_name' => env('LICENSE_CONTACT_NAME', 'Proveedor del sistema'),

    'contact_phone' => env('LICENSE_CONTACT_PHONE', ''),

    'timezone' => env('LICENSE_TIMEZONE', 'America/Lima'),

    'warning_days' => array_map(
        'intval',
        explode(',', env('LICENSE_WARNING_DAYS', '5,3,0'))
    ),
];
