<?php

namespace Tests\Unit;

use App\Services\LicenseVerifierService;
use Tests\TestCase;

class LicenseVerifierTest extends TestCase
{
    private string $testPrivateKeyPem = "-----BEGIN PRIVATE KEY-----\nMC4CAQAwBQYDK2VwBCIEICeRet7FPapWYBPxrBsWXnzHsei7qlAiSi0OZANeht97\n-----END PRIVATE KEY-----";
    private string $testPublicKeyPem = "-----BEGIN PUBLIC KEY-----\nMCowBQYDK2VwAyEApeLJ0fVNkrRnT3E95ZeuxcO1B8XjhatwmrpRqA+GUas=\n-----END PUBLIC KEY-----";

    public function test_verify_fails_on_empty_code(): void
    {
        $res = LicenseVerifierService::verify('', $this->testPublicKeyPem, 'RIVIERA-ESMERALDA-8F31A2C9');
        $this->assertFalse($res['isValid']);
        $this->assertStringContainsString('vacío', strtolower($res['reason'] ?? ''));
    }

    public function test_verify_fails_on_invalid_prefix(): void
    {
        $res = LicenseVerifierService::verify('LIC2.abc.def', $this->testPublicKeyPem, 'RIVIERA-ESMERALDA-8F31A2C9');
        $this->assertFalse($res['isValid']);
        $this->assertStringContainsString('lic1', strtolower($res['reason'] ?? ''));
    }

    public function test_verify_fails_on_wrong_installation_id(): void
    {
        $payload = [
            'version' => 1,
            'licenseId' => 'LIC-TEST01',
            'clientId' => 'cli_test',
            'installationId' => 'RIVIERA-ESMERALDA-OTHER',
            'sequence' => 1,
            'issuedAt' => '2026-08-12T16:00:00-05:00',
            'startsAt' => '2026-08-12T00:00:00-05:00',
            'expiresAt' => '2026-12-31T23:59:59-05:00',
        ];

        ksort($payload);
        $canonicalJson = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $payloadB64 = LicenseVerifierService::base64UrlEncode($canonicalJson);
        $code = "LIC1.{$payloadB64}.fakesig";

        $res = LicenseVerifierService::verify($code, $this->testPublicKeyPem, 'RIVIERA-ESMERALDA-8F31A2C9');
        $this->assertFalse($res['isValid']);
        $this->assertStringContainsString('otra instalación', strtolower($res['reason'] ?? ''));
    }

    public function test_verify_fails_when_signature_is_tampered(): void
    {
        $payload = [
            'version' => 1,
            'licenseId' => 'LIC-TEST01',
            'clientId' => 'cli_test',
            'installationId' => 'RIVIERA-ESMERALDA-8F31A2C9',
            'sequence' => 1,
            'issuedAt' => '2026-08-12T16:00:00-05:00',
            'startsAt' => '2026-08-12T00:00:00-05:00',
            'expiresAt' => '2026-12-31T23:59:59-05:00',
        ];

        ksort($payload);
        $canonicalJson = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);
        $payloadB64 = LicenseVerifierService::base64UrlEncode($canonicalJson);
        $fakeSignatureB64 = LicenseVerifierService::base64UrlEncode(str_repeat("\x00", 64));

        $code = "LIC1.{$payloadB64}.{$fakeSignatureB64}";

        $res = LicenseVerifierService::verify($code, $this->testPublicKeyPem, 'RIVIERA-ESMERALDA-8F31A2C9');
        $this->assertFalse($res['isValid']);
        $this->assertStringContainsString('firma', strtolower($res['reason'] ?? ''));
    }

    public function test_verify_succeeds_with_valid_signature_and_canonical_bytes(): void
    {
        $payload = [
            'version' => 1,
            'licenseId' => 'LIC-UNIT01',
            'clientId' => 'cli_unit',
            'installationId' => 'RIVIERA-ESMERALDA-TESTUNIT',
            'sequence' => 2,
            'issuedAt' => '2026-08-12T16:00:00-05:00',
            'startsAt' => '2026-08-12T00:00:00-05:00',
            'expiresAt' => '2026-12-31T23:59:59-05:00',
        ];

        ksort($payload);
        $canonicalJson = json_encode($payload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        $privResource = openssl_pkey_get_private($this->testPrivateKeyPem);
        openssl_sign($canonicalJson, $rawSignature, $privResource, 0);

        $payloadB64 = LicenseVerifierService::base64UrlEncode($canonicalJson);
        $sigB64 = LicenseVerifierService::base64UrlEncode($rawSignature);

        $code = "LIC1.{$payloadB64}.{$sigB64}";

        $verifyResult = LicenseVerifierService::verify($code, $this->testPublicKeyPem, 'RIVIERA-ESMERALDA-TESTUNIT', 'cli_unit');

        $this->assertTrue($verifyResult['isValid']);
        $this->assertNull($verifyResult['reason']);
        $this->assertEquals('LIC-UNIT01', $verifyResult['payload']['licenseId']);
        $this->assertEquals(2, $verifyResult['payload']['sequence']);
    }
}
