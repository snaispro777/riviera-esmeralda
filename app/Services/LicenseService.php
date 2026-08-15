<?php

namespace App\Services;

use App\Models\License;
use App\Models\LicenseAuditLog;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Log;

class LicenseStatusResult
{
    public function __construct(
        public string $state,
        public ?Carbon $expiresAt = null,
        public ?Carbon $startsAt = null,
        public ?Carbon $issuedAt = null,
        public int $daysRemaining = 0,
        public int $warningLevel = 0,
        public ?string $reason = null,
        public string $installationId = '',
        public ?string $clientId = null,
        public ?string $licenseId = null,
        public ?int $sequence = null,
        public ?Carbon $activatedAt = null,
        public bool $clockNormal = true
    ) {}

    public function toArray(): array
    {
        return [
            'state' => $this->state,
            'expiresAt' => $this->expiresAt?->toIso8601String(),
            'startsAt' => $this->startsAt?->toIso8601String(),
            'issuedAt' => $this->issuedAt?->toIso8601String(),
            'daysRemaining' => $this->daysRemaining,
            'warningLevel' => $this->warningLevel,
            'reason' => $this->reason,
            'installationId' => $this->installationId,
            'clientId' => $this->clientId,
            'licenseId' => $this->licenseId,
            'sequence' => $this->sequence,
            'activatedAt' => $this->activatedAt?->toIso8601String(),
            'clockNormal' => $this->clockNormal,
            'isBlocked' => in_array($this->state, ['EXPIRED', 'INVALID', 'NOT_CONFIGURED']),
        ];
    }
}

class LicenseService
{
    public const STATE_ACTIVE = 'ACTIVE';
    public const STATE_EXPIRING = 'EXPIRING';
    public const STATE_EXPIRES_TODAY = 'EXPIRES_TODAY';
    public const STATE_EXPIRED = 'EXPIRED';
    public const STATE_INVALID = 'INVALID';
    public const STATE_NOT_CONFIGURED = 'NOT_CONFIGURED';

    private const CACHE_KEY = 'license_check_status_v1';

    /**
     * Obtiene el estado actual de la licencia con caché seguro.
     */
    public static function getStatus(bool $bypassCache = false): LicenseStatusResult
    {
        if (! $bypassCache && Cache::has(self::CACHE_KEY)) {
            $cached = Cache::get(self::CACHE_KEY);
            if ($cached instanceof LicenseStatusResult) {
                return $cached;
            }
        }

        $result = self::computeStatus();

        // Caching: Duración corta (máximo 300 segundos, o 60 segundos si falta poco para expirar)
        $ttl = $result->daysRemaining <= 1 ? 60 : 300;
        Cache::put(self::CACHE_KEY, $result, $ttl);

        return $result;
    }

    /**
     * Calcula dinámicamente el estado de la licencia sin depender de campos estáticos.
     */
    public static function computeStatus(): LicenseStatusResult
    {
        $installationId = InstallationIdentityService::getInstallationId();
        $timezone = config('license.timezone', 'America/Lima');
        $now = Carbon::now($timezone);

        // 1. Verificar integridad del reloj
        $clockInspection = TrustedClockService::inspectClock($installationId);
        if (! $clockInspection['isNormal']) {
            self::logEvent($installationId, 'license.clock_anomaly', [
                'drift_seconds' => $clockInspection['driftSeconds'],
                'last_trusted' => $clockInspection['lastTrusted']?->toIso8601String(),
                'now' => $now->toIso8601String(),
            ]);

            return new LicenseStatusResult(
                state: self::STATE_INVALID,
                reason: 'Se detectó una alteración en el reloj del sistema.',
                installationId: $installationId,
                clockNormal: false
            );
        }

        // 2. Obtener la última licencia activa registrada
        $activeLicense = License::where('installation_id', $installationId)
            ->where('status', 'active')
            ->orderBy('sequence', 'desc')
            ->first();

        if (! $activeLicense) {
            return new LicenseStatusResult(
                state: self::STATE_NOT_CONFIGURED,
                reason: 'La aplicación no cuenta con una licencia configurada.',
                installationId: $installationId
            );
        }

        // 3. Verificar la firma del código almacenado para asegurar que no fue manipulado en la base de datos
        $publicKeyPem = self::getPublicKeyPem();
        if (! $publicKeyPem) {
            return new LicenseStatusResult(
                state: self::STATE_INVALID,
                reason: 'No se pudo validar la licencia debido a un problema de configuración de la clave pública.',
                installationId: $installationId
            );
        }

        $verification = LicenseVerifierService::verify(
            $activeLicense->license_code,
            $publicKeyPem,
            $installationId,
            config('license.client_id')
        );

        if (! $verification['isValid']) {
            return new LicenseStatusResult(
                state: self::STATE_INVALID,
                reason: $verification['reason'] ?? 'La licencia almacenada no superó las comprobaciones de integridad.',
                installationId: $installationId,
                clientId: $activeLicense->client_id,
                licenseId: $activeLicense->license_id,
                sequence: $activeLicense->sequence
            );
        }

        // 4. Evaluar vigencia de fechas
        $expiresAt = Carbon::parse($activeLicense->expires_at, $timezone)->endOfDay();
        $startsAt = Carbon::parse($activeLicense->starts_at, $timezone)->startOfDay();
        $issuedAt = Carbon::parse($activeLicense->issued_at, $timezone);

        // Si la hora actual es estrictamente mayor al final del día de vencimiento (23:59:59)
        if ($now->greaterThan($expiresAt)) {
            return new LicenseStatusResult(
                state: self::STATE_EXPIRED,
                expiresAt: $expiresAt,
                startsAt: $startsAt,
                issuedAt: $issuedAt,
                daysRemaining: 0,
                warningLevel: 3,
                reason: 'La licencia de uso ha vencido.',
                installationId: $installationId,
                clientId: $activeLicense->client_id,
                licenseId: $activeLicense->license_id,
                sequence: $activeLicense->sequence,
                activatedAt: Carbon::parse($activeLicense->activated_at)
            );
        }

        // Calcular días restantes basado en fechas calendario en America/Lima
        $todayDate = $now->copy()->startOfDay();
        $expireDate = $expiresAt->copy()->startOfDay();
        $daysRemaining = (int) $todayDate->diffInDays($expireDate, false);

        if ($daysRemaining < 0) {
            $daysRemaining = 0;
        }

        // Determinar estado y nivel de aviso
        if ($todayDate->isSameDay($expireDate)) {
            $state = self::STATE_EXPIRES_TODAY;
            $warningLevel = 3;
        } elseif ($daysRemaining <= 3) {
            $state = self::STATE_EXPIRING;
            $warningLevel = 2;
        } elseif ($daysRemaining <= 5) {
            $state = self::STATE_EXPIRING;
            $warningLevel = 1;
        } else {
            $state = self::STATE_ACTIVE;
            $warningLevel = 0;
        }

        return new LicenseStatusResult(
            state: $state,
            expiresAt: $expiresAt,
            startsAt: $startsAt,
            issuedAt: $issuedAt,
            daysRemaining: $daysRemaining,
            warningLevel: $warningLevel,
            reason: null,
            installationId: $installationId,
            clientId: $activeLicense->client_id,
            licenseId: $activeLicense->license_id,
            sequence: $activeLicense->sequence,
            activatedAt: Carbon::parse($activeLicense->activated_at)
        );
    }

    /**
     * Procesa y activa un nuevo código de renovación de licencia.
     *
     * @return array{success: bool, message: string, expiresAt: string|null}
     */
    public static function activate(string $licenseCode, ?int $userId = null, ?string $ipAddress = null): array
    {
        $installationId = InstallationIdentityService::getInstallationId();
        $code = trim($licenseCode);

        $publicKeyPem = self::getPublicKeyPem();
        if (! $publicKeyPem) {
            self::logEvent($installationId, 'license.activation_failed', ['reason' => 'missing_public_key'], $userId, $ipAddress);

            return [
                'success' => false,
                'message' => 'No se pudo validar la licencia debido a un problema de configuración de la clave pública.',
                'expiresAt' => null,
            ];
        }

        $expectedClientId = config('license.client_id');
        $verification = LicenseVerifierService::verify($code, $publicKeyPem, $installationId, $expectedClientId);

        if (! $verification['isValid']) {
            self::logEvent($installationId, 'license.activation_failed', ['reason' => $verification['reason']], $userId, $ipAddress);

            return [
                'success' => false,
                'message' => $verification['reason'] ?? 'El código no es válido.',
                'expiresAt' => null,
            ];
        }

        $payload = $verification['payload'];

        // Inspeccionar licencia actual guardada
        $currentLicense = License::where('installation_id', $installationId)
            ->where('status', 'active')
            ->orderBy('sequence', 'desc')
            ->first();

        if ($currentLicense) {
            // Replay Check 1: Mismo código exacto y misma secuencia -> Idempotente
            if ($currentLicense->sequence === (int) $payload['sequence'] && $currentLicense->license_code === $code) {
                return [
                    'success' => true,
                    'message' => 'La licencia ya se encuentra activada.',
                    'expiresAt' => Carbon::parse($currentLicense->expires_at)->format('Y-m-d'),
                ];
            }

            // Replay Check 2: Secuencia menor o igual con contenido distinto
            if ((int) $payload['sequence'] <= $currentLicense->sequence) {
                self::logEvent($installationId, 'license.activation_failed', [
                    'reason' => 'sequence_lower_or_equal',
                    'attempted_sequence' => $payload['sequence'],
                    'current_sequence' => $currentLicense->sequence,
                ], $userId, $ipAddress);

                return [
                    'success' => false,
                    'message' => 'Esta renovación es anterior a la licencia actual.',
                    'expiresAt' => null,
                ];
            }

            // Check 3: Vencimiento que no amplía la vigencia
            $timezone = config('license.timezone', 'America/Lima');
            $newExpiresAt = Carbon::parse($payload['expiresAt'], $timezone)->endOfDay();
            $currentExpiresAt = Carbon::parse($currentLicense->expires_at, $timezone)->endOfDay();

            if ($newExpiresAt->lessThanOrEqualTo($currentExpiresAt)) {
                self::logEvent($installationId, 'license.activation_failed', [
                    'reason' => 'expiration_not_extended',
                ], $userId, $ipAddress);

                return [
                    'success' => false,
                    'message' => 'El código ingresado no extiende la fecha de vencimiento actual.',
                    'expiresAt' => null,
                ];
            }
        }

        // Ejecutar activación dentro de una transacción
        try {
            DB::transaction(function () use ($payload, $code, $installationId, $userId, $ipAddress) {
                $timezone = config('license.timezone', 'America/Lima');
                $now = Carbon::now($timezone);

                // Marcar licencias anteriores como renovadas
                License::where('installation_id', $installationId)
                    ->where('status', 'active')
                    ->update(['status' => 'renewed']);

                // Crear nueva licencia activa
                License::create([
                    'installation_id' => $installationId,
                    'license_id' => $payload['licenseId'],
                    'client_id' => $payload['clientId'],
                    'sequence' => (int) $payload['sequence'],
                    'issued_at' => Carbon::parse($payload['issuedAt'], $timezone),
                    'starts_at' => Carbon::parse($payload['startsAt'], $timezone),
                    'expires_at' => Carbon::parse($payload['expiresAt'], $timezone),
                    'license_code' => $code,
                    'activated_at' => $now,
                    'last_validated_at' => $now,
                    'status' => 'active',
                ]);

                // Actualizar reloj confiable
                TrustedClockService::touchTrustedTime($installationId, $now);

                // Log de auditoría
                self::logEvent($installationId, 'license.activated', [
                    'license_id' => $payload['licenseId'],
                    'sequence' => $payload['sequence'],
                    'expires_at' => $payload['expiresAt'],
                ], $userId, $ipAddress);
            });

            // Invalidate cache immediately
            self::clearCache();

            $formattedDate = Carbon::parse($payload['expiresAt'])->translatedFormat('d \d\e F \d\e Y');

            return [
                'success' => true,
                'message' => "Licencia renovada correctamente hasta el {$formattedDate}.",
                'expiresAt' => Carbon::parse($payload['expiresAt'])->format('Y-m-d'),
            ];
        } catch (\Throwable $e) {
            Log::error('Error al activar licencia en base de datos: '.$e->getMessage(), ['exception' => $e]);

            return [
                'success' => false,
                'message' => 'Ocurrió un error interno al guardar la activación. Intente nuevamente.',
                'expiresAt' => null,
            ];
        }
    }

    /**
     * Invalida la caché del estado de licencia.
     */
    public static function clearCache(): void
    {
        Cache::forget(self::CACHE_KEY);
    }

    /**
     * Carga el contenido PEM de la clave pública.
     */
    public static function getPublicKeyPem(): ?string
    {
        $path = config('license.public_key_path');
        if (! str_starts_with($path, '/') && ! preg_match('/^[A-Za-z]:\\\\/', $path)) {
            $path = base_path($path);
        }

        if (! File::exists($path)) {
            return null;
        }

        $pem = File::get($path);
        if (! str_contains($pem, 'BEGIN PUBLIC KEY')) {
            return null;
        }

        return $pem;
    }

    /**
     * Log de auditoría de eventos de licencia.
     */
    private static function logEvent(string $installationId, string $eventType, array $details = [], ?int $userId = null, ?string $ipAddress = null): void
    {
        try {
            LicenseAuditLog::create([
                'user_id' => $userId,
                'installation_id' => $installationId,
                'event_type' => $eventType,
                'details' => $details,
                'ip_address' => $ipAddress,
                'created_at' => now(),
            ]);
        } catch (\Throwable $e) {
            Log::warning('No se pudo registrar el evento de auditoría de licencia: '.$e->getMessage());
        }
    }
}
