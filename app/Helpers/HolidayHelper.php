<?php

namespace App\Helpers;

use Carbon\Carbon;

class HolidayHelper
{
    /**
     * Obtiene los feriados de Perú para un año específico.
     * Incluye feriados fijos y móviles.
     */
    public static function getHolidays(int $year): array
    {
        $holidays = [
            // Fijos
            "$year-01-01" => "Año Nuevo",
            "$year-05-01" => "Día del Trabajo",
            "$year-06-07" => "Batalla de Arica",
            "$year-06-29" => "San Pedro y San Pablo",
            "$year-07-23" => "Día de la Fuerza Aérea",
            "$year-07-28" => "Fiestas Patrias",
            "$year-07-29" => "Fiestas Patrias",
            "$year-08-06" => "Batalla de Junín",
            "$year-08-30" => "Santa Rosa de Lima",
            "$year-10-08" => "Combate de Angamos",
            "$year-11-01" => "Todos los Santos",
            "$year-12-08" => "Inmaculada Concepción",
            "$year-12-09" => "Batalla de Ayacucho",
            "$year-12-25" => "Navidad",
        ];

        // Feriados móviles (Semana Santa)
        $easter = Carbon::createFromTimestamp(easter_date($year));
        $thursday = $easter->copy()->subDays(3)->format('Y-m-d');
        $friday = $easter->copy()->subDays(2)->format('Y-m-d');

        $holidays[$thursday] = "Jueves Santo";
        $holidays[$friday] = "Viernes Santo";

        return $holidays;
    }

    /**
     * Obtiene feriados para un rango de años.
     */
    public static function getHolidaysInRange(string $startDate, string $endDate): array
    {
        $startYear = Carbon::parse($startDate)->year;
        $endYear = Carbon::parse($endDate)->year;

        $allHolidays = [];
        for ($year = $startYear; $year <= $endYear; $year++) {
            $allHolidays = array_merge($allHolidays, self::getHolidays($year));
        }

        return $allHolidays;
    }
}
