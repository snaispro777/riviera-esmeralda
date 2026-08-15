<?php

namespace Tests\Feature;

use App\Models\User;
use App\Services\InstallationIdentityService;
use App\Services\LicenseService;
use App\Services\LicenseVerifierService;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\File;
use Tests\TestCase;

class EnsureValidLicenseMiddlewareTest extends TestCase
{
    use RefreshDatabase;

    private string $testPrivateKeyPem = "-----BEGIN PRIVATE KEY-----\nMC4CAQAwBQYDK2VwBCIEICeRet7FPapWYBPxrBsWXnzHsei7qlAiSi0OZANeht97\n-----END PRIVATE KEY-----";
    private string $testPublicKeyPem = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEApeLJ0fVNkrRnT3E95ZeuxcO1B8XjhatwmrpRqA+GUas=\n-----END PUBLIC KEY-----";
    private string $testPublicKeyPath;

    protected function setUp(): void
    {
        parent::setUp();

        $this->testPublicKeyPath = storage_path('app/license/test_public_mw.pem');
        File::ensureDirectoryExists(dirname($this->testPublicKeyPath));
        File::put($this->testPublicKeyPath, $this->testPublicKeyPem);

        config(['license.public_key_path' => $this->testPublicKeyPath]);
        config(['license.client_id' => 'CAPSUR-001']);
        config(['license.bypass_in_tests' => false]);

        LicenseService::clearCache();
    }

    protected function tearDown(): void
    {
        if (File::exists($this->testPublicKeyPath)) {
            File::delete($this->testPublicKeyPath);
        }
        parent::tearDown();
    }

    private function activateValidLicense(): void
    {
        $installationId = InstallationIdentityService::getInstallationId();
        $now = Carbon::now('America/Lima');

        $payload = [
            'version' => 1,
            'licenseId' => 'LIC-MW-01',
            'clientId' => 'CAPSUR-001',
            'installationId' => $installationId,
            'sequence' => 1,
            'issuedAt' => $now->toIso8601String(),
            'startsAt' => $now->copy()->subDay()->toIso8601String(),
            'expiresAt' => $now->copy()->addMonth()->toIso8601String(),
        ];

        ksort($payload);
        $canonicalJson = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $privResource = openssl_pkey_get_private($this->testPrivateKeyPem);
        openssl_sign($canonicalJson, $signature, $privResource, 0);

        $payloadB64 = LicenseVerifierService::base64UrlEncode($canonicalJson);
        $sigB64 = LicenseVerifierService::base64UrlEncode($signature);

        $code = "LIC1.{$payloadB64}.{$sigB64}";

        LicenseService::activate($code);
    }

    public function test_blocks_operational_routes_when_unconfigured(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertRedirect(route('license.expired'));
    }

    public function test_allows_operational_routes_when_license_is_active(): void
    {
        $user = User::factory()->create();
        $this->activateValidLicense();

        $response = $this->actingAs($user)->get('/dashboard');

        $response->assertOk();
    }

    public function test_always_allows_license_and_logout_routes(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->get('/license/expired')->assertOk();
        $this->actingAs($user)->get('/settings/license')->assertOk();
        $this->actingAs($user)->get('/license/installation-id')->assertOk();
    }

    public function test_returns_json_403_for_blocked_ajax_requests(): void
    {
        $user = User::factory()->create();

        $response = $this->actingAs($user)->postJson('/tours', [
            'date' => '2026-10-01',
            'departure_time' => '08:30:00',
        ]);

        $response->assertStatus(403);
        $response->assertJsonStructure(['message', 'license_state', 'redirect']);
    }
}
