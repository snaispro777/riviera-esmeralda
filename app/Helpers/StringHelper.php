<?php

namespace App\Helpers;

class StringHelper
{
    /**
     * Convierte un string de snake_case a camelCase
     */
    public static function snakeToCamel(string $string): string
    {
        return lcfirst(str_replace('_', '', ucwords($string, '_')));
    }

    /**
     * Convierte las claves de un array de snake_case a camelCase
     */
    public static function convertKeysToCamel(array $array): array
    {
        $result = [];
        foreach ($array as $key => $value) {
            $newKey = self::snakeToCamel($key);
            $result[$newKey] = is_array($value) ? self::convertKeysToCamel($value) : $value;
        }

        return $result;
    }
}

