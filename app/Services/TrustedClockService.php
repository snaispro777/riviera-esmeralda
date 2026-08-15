<?php

namespace App\Services;

use App\Models\LicenseClockState;
use Carbon\Carbon;

class TrustedClockService
{
    private const TOLERANCE_SECONDS = 3600; // 1 hour tolerance for normal time adjustments

    /**
     * Checks current time in America/Lima against last trusted time.
     *
     * @return array{isNormal: bool, now: Carbon, lastTrusted: Carbon|null, driftSeconds: int}
     */
    public static function inspectClock(string $installationId): array
    {
        $timezone = config('license.timezone', 'America/Lima');
        $now = Carbon::now($timezone);

        $state = LicenseClockState::where('installation_id', $installationId)->first();

        if (! $state) {
            LicenseClockState::create([
                'installation_id' => $installationId,
                'last_trusted_time' => $now,
            ]);

            return [
                'isNormal' => true,
                'now' => $now,
                'lastTrusted' => $now,
                'driftSeconds' => 0,
            ];
        }

        $lastTrusted = Carbon::parse($state->last_trusted_time, $timezone);

        if ($now->lessThan($lastTrusted->copy()->subSeconds(self::TOLERANCE_SECONDS))) {
            $drift = $lastTrusted->diffInSeconds($now);

            return [
                'isNormal' => false,
                'now' => $now,
                'lastTrusted' => $lastTrusted,
                'driftSeconds' => (int) $drift,
            ];
        }

        if ($now->greaterThan($lastTrusted)) {
            $state->update(['last_trusted_time' => $now]);
        }

        return [
            'isNormal' => true,
            'now' => $now,
            'lastTrusted' => max($now, $lastTrusted),
            'driftSeconds' => 0,
        ];
    }

    /**
     * Explicitly update trusted clock time.
     */
    public static function touchTrustedTime(string $installationId, ?Carbon $time = null): void
    {
        $timezone = config('license.timezone', 'America/Lima');
        $targetTime = $time ?? Carbon::now($timezone);

        LicenseClockState::updateOrCreate(
            ['installation_id' => $installationId],
            ['last_trusted_time' => $targetTime]
        );
    }
}
