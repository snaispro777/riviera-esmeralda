<?php

namespace Tests\Feature;

use App\Models\License;
use App\Services\InstallationIdentityService;
use App\Services\LicenseService;
use App\Services\LicenseVerifierService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class LicenseServiceTest extends TestCase
{
    use RefreshDatabase;

    private string $testPrivateKeyPem = "-----BEGIN PRIVATE KEY-----\nMC4CAQAwBQYDK2VwBCIEICeRet7FPapWYBPxrBsWXnzHsei7qlAiSi0OZANeht97\n-----END PRIVATE KEY-----";
    private string $testPublicKeyPem = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEApeLJ0fVNkrRnT3E95ZeuxcO1B8XjhatwmrpRqA+GUas=\n-----END PUBLIC KEY-----";
    private string $testPublicKeyPath;

    protected function setUp(): void
    {
        parent::setUp();

        $this->testPublicKeyPath = storage_path('app/license/test_public.pem');
        File::ensureDirectoryExists(dirname($this->testPublicKeyPath));
        File::put($this->testPublicKeyPath, $this->testPublicKeyPem);

        config(['license.public_key_path' => $this->testPublicKeyPath]);
        config(['license.client_id' => 'CAPSUR-001']);
        config(['license.timezone' => 'America/Lima']);

        LicenseService::clearCache();
    }

    protected function tearDown(): void
    {
        if (File::exists($this->testPublicKeyPath)) {
            File::delete($this->testPublicKeyPath);
        }
        parent::tearDown();
    }

    private function generateSignedCode(array $payloadOverriding = []): string
    {
        $installationId = InstallationIdentityService::getInstallationId();
        $now = Carbon::now('America/Lima');

        $payload = array_merge([
            'version' => 1,
            'licenseId' => 'LIC-TEST-'.rand(100, 999),
            'clientId' => 'CAPSUR-001',
            'installationId' => $installationId,
            'sequence' => 1,
            'issuedAt' => $now->toIso8601String(),
            'startsAt' => $now->copy()->subDay()->toIso8601String(),
            'expiresAt' => $now->copy()->addDays(30)->toIso8601String(),
        ], $payloadOverriding);

        ksort($payload);
        $canonicalJson = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $privResource = openssl_pkey_get_private($this->testPrivateKeyPem);
        openssl_sign($canonicalJson, $signature, $privResource, 0);

        $payloadB64 = LicenseVerifierService::base64UrlEncode($canonicalJson);
        $sigB64 = LicenseVerifierService::base64UrlEncode($signature);

        return "LIC1.{$payloadB64}.{$sigB64}";
    }

    public function test_status_returns_not_configured_when_db_is_empty(): void
    {
        $status = LicenseService::getStatus(true);
        $this->assertEquals(LicenseService::STATE_NOT_CONFIGURED, $status->state);
        $this->assertTrue($status->toArray()['isBlocked']);
    }

    public function test_activate_license_successfully(): void
    {
        $code = $this->generateSignedCode(['sequence' => 1]);

        $result = LicenseService::activate($code);

        $this->assertTrue($result['success']);
        $this->assertStringContainsString('renovada', strtolower($result['message']));

        $status = LicenseService::getStatus(true);
        $this->assertEquals(LicenseService::STATE_ACTIVE, $status->state);
        $this->assertFalse($status->toArray()['isBlocked']);
        $this->assertEquals(0, $status->warningLevel);
    }

    public function test_activate_rejects_lower_sequence(): void
    {
        $code1 = $this->generateSignedCode(['sequence' => 5]);
        LicenseService::activate($code1);

        $code2 = $this->generateSignedCode(['sequence' => 3]);
        $result = LicenseService::activate($code2);

        $this->assertFalse($result['success']);
        $this->assertStringContainsString('anterior', strtolower($result['message']));
    }

    public function test_activate_is_idempotent_for_exact_same_code(): void
    {
        $code = $this->generateSignedCode(['sequence' => 10]);
        LicenseService::activate($code);

        $result = LicenseService::activate($code);
        $this->assertTrue($result['success']);
        $this->assertStringContainsString('ya se encuentra activada', strtolower($result['message']));
    }

    public function test_warning_levels_and_expiration_calculation(): void
    {
        $now = Carbon::now('America/Lima');

        // Test 5 days remaining -> EXPIRING Level 1
        License::query()->delete();
        $code5Days = $this->generateSignedCode([
            'sequence' => 1,
            'expiresAt' => $now->copy()->addDays(5)->toIso8601String(),
        ]);
        LicenseService::activate($code5Days);
        $status = LicenseService::getStatus(true);
        $this->assertEquals(LicenseService::STATE_EXPIRING, $status->state);
        $this->assertEquals(1, $status->warningLevel);

        // Test 3 days remaining -> EXPIRING Level 2
        License::query()->delete();
        $code3Days = $this->generateSignedCode([
            'sequence' => 2,
            'expiresAt' => $now->copy()->addDays(3)->toIso8601String(),
        ]);
        LicenseService::activate($code3Days);
        $status = LicenseService::getStatus(true);
        $this->assertEquals(LicenseService::STATE_EXPIRING, $status->state);
        $this->assertEquals(2, $status->warningLevel);

        // Test Expiration day (0 days) -> EXPIRES_TODAY Level 3
        License::query()->delete();
        $codeToday = $this->generateSignedCode([
            'sequence' => 3,
            'expiresAt' => $now->copy()->toIso8601String(),
        ]);
        LicenseService::activate($codeToday);
        $status = LicenseService::getStatus(true);
        $this->assertEquals(LicenseService::STATE_EXPIRES_TODAY, $status->state);
        $this->assertEquals(3, $status->warningLevel);
        $this->assertFalse($status->toArray()['isBlocked']); // Allowed until 23:59:59

        // Test Expired date (yesterday) -> EXPIRED Level 3, isBlocked = true
        License::query()->delete();
        $codeExpired = $this->generateSignedCode([
            'sequence' => 4,
            'expiresAt' => $now->copy()->subDays(2)->toIso8601String(),
        ]);
        LicenseService::activate($codeExpired);
        $status = LicenseService::getStatus(true);
        $this->assertEquals(LicenseService::STATE_EXPIRED, $status->state);
        $this->assertTrue($status->toArray()['isBlocked']);
    }
}
