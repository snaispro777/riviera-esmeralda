<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class InstallationIdentityService
{
    private const FILE_PATH = 'license/installation_id';
    private const PREFIX = 'RIVIERA-ESMERALDA-';

    /**
     * Get or create the unique, persistent installation ID for this PC.
     */
    public static function getInstallationId(): string
    {
        if (Storage::disk('local')->exists(self::FILE_PATH)) {
            $id = trim(Storage::disk('local')->get(self::FILE_PATH));
            if (! empty($id) && str_starts_with($id, self::PREFIX)) {
                return $id;
            }
        }

        $id = self::generateUniqueId();
        Storage::disk('local')->put(self::FILE_PATH, $id);

        return $id;
    }

    /**
     * Generates a stable installation identifier.
     */
    private static function generateUniqueId(): string
    {
        $uname = php_uname('n').'-'.php_uname('s').'-'.php_uname('r');
        $hash = strtoupper(substr(hash('sha256', $uname.'-'.Str::uuid()->toString()), 0, 8));

        return self::PREFIX.$hash;
    }
}
