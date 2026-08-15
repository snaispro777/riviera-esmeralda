<?php

namespace App\Helpers;

class CommissionHelper
{
    /**
     * Retención mínima base corporativa por defecto (soles por asiento).
     */
    public const DEFAULT_MIN_RETENTION = 20.00;

    /**
     * Calcula la retención efectiva por asiento y ganancias del vendedor de forma genérica:
     * - Aplica la retención configurada del vendedor por asiento (mínimo S/ 20.00 por defecto si no está especificada).
     * - Retención de la empresa = retención_por_asiento * cantidad_asientos.
     * - Ganancia del vendedor = total_venta - retención_empresa.
     *
     * @param float $configuredRetention Retención configurada para el vendedor (mínimo S/ 20.00 por defecto)
     * @param float $totalSellingPrice Precio total de venta de la reservación
     * @param int $seatsCount Cantidad de asientos de la reservación
     * @return array{
     *     unitPrice: float,
     *     configuredRetention: float,
     *     effectiveRetentionPerSeat: float,
     *     companyRetention: float,
     *     sellerEarnings: float
     * }
     */
    public static function calculateRetention(float $configuredRetention, float $totalSellingPrice, int $seatsCount): array
    {
        $baseRetention = $configuredRetention > 0 ? $configuredRetention : self::DEFAULT_MIN_RETENTION;
        $unitPrice = $seatsCount > 0 ? ($totalSellingPrice / $seatsCount) : 0.0;

        $effectiveRetentionPerSeat = $baseRetention;

        $companyRetention = round($effectiveRetentionPerSeat * $seatsCount, 2);
        $sellerEarnings = max(0.0, round($totalSellingPrice - $companyRetention, 2));

        return [
            'unitPrice' => round($unitPrice, 2),
            'configuredRetention' => $baseRetention,
            'effectiveRetentionPerSeat' => $effectiveRetentionPerSeat,
            'companyRetention' => $companyRetention,
            'sellerEarnings' => $sellerEarnings,
        ];
    }
}
