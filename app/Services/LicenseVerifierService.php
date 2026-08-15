<?php

namespace App\Services;

class LicenseVerifierService
{
    /**
     * Verifies a LIC1 code against a public key PEM and expected installation ID.
     *
     * @return array{isValid: bool, reason: string|null, payload: array<string, mixed>|null, canonicalJson: string|null}
     */
    public static function verify(string $licenseCode, string $publicKeyPem, string $expectedInstallationId, ?string $expectedClientId = null): array
    {
        $code = trim($licenseCode);

        if (empty($code)) {
            return ['isValid' => false, 'reason' => 'El código de licencia está vacío.', 'payload' => null, 'canonicalJson' => null];
        }

        if (strlen($code) > 8192) {
            return ['isValid' => false, 'reason' => 'El código de licencia excede la longitud máxima permitida.', 'payload' => null, 'canonicalJson' => null];
        }

        $parts = explode('.', $code);
        if (count($parts) !== 3 || $parts[0] !== 'LIC1') {
            return ['isValid' => false, 'reason' => 'El formato del código no coincide con la especificación LIC1.', 'payload' => null, 'canonicalJson' => null];
        }

        $payloadBase64Url = $parts[1];
        $signatureBase64Url = $parts[2];

        try {
            $canonicalJson = self::base64UrlDecode($payloadBase64Url);
            $signature = self::base64UrlDecode($signatureBase64Url);
        } catch (\Throwable $e) {
            return ['isValid' => false, 'reason' => 'Error al decodificar la estructura Base64URL del código.', 'payload' => null, 'canonicalJson' => null];
        }

        $payload = json_decode($canonicalJson, true);
        if (! is_array($payload)) {
            return ['isValid' => false, 'reason' => 'El contenido del código no es un JSON válido.', 'payload' => null, 'canonicalJson' => null];
        }

        $requiredFields = ['version', 'licenseId', 'clientId', 'installationId', 'sequence', 'issuedAt', 'startsAt', 'expiresAt'];
        foreach ($requiredFields as $field) {
            if (! array_key_exists($field, $payload)) {
                return ['isValid' => false, 'reason' => "Falta el campo obligatorio '{$field}' en la licencia.", 'payload' => null, 'canonicalJson' => null];
            }
        }

        if ($payload['version'] !== 1) {
            return ['isValid' => false, 'reason' => "Versión de licencia desactualizada o desconocida ({$payload['version']}).", 'payload' => null, 'canonicalJson' => null];
        }

        if ($payload['installationId'] !== $expectedInstallationId) {
            return ['isValid' => false, 'reason' => 'El código pertenece a otra instalación.', 'payload' => null, 'canonicalJson' => null];
        }

        if ($expectedClientId !== null && $payload['clientId'] !== $expectedClientId) {
            return ['isValid' => false, 'reason' => 'El código pertenece a otro cliente.', 'payload' => null, 'canonicalJson' => null];
        }

        // Reconstruct canonical JSON for signature verification
        $rebuiltPayload = $payload;
        ksort($rebuiltPayload);
        $rebuiltCanonicalJson = json_encode($rebuiltPayload, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE);

        // Signature check via Sodium (if available) or OpenSSL fallback
        $signatureValid = self::verifySignature($signature, $rebuiltCanonicalJson, $publicKeyPem);
        if (! $signatureValid) {
            return ['isValid' => false, 'reason' => 'La firma digital criptográfica no es válida o fue alterada.', 'payload' => null, 'canonicalJson' => null];
        }

        return [
            'isValid' => true,
            'reason' => null,
            'payload' => $payload,
            'canonicalJson' => $rebuiltCanonicalJson,
        ];
    }

    /**
     * Decodes Base64URL string strictly.
     */
    public static function base64UrlDecode(string $input): string
    {
        $remainder = strlen($input) % 4;
        if ($remainder) {
            $input .= str_repeat('=', 4 - $remainder);
        }

        $decoded = base64_decode(strtr($input, '-_', '+/'), true);
        if ($decoded === false) {
            throw new \InvalidArgumentException('Base64URL invalido');
        }

        return $decoded;
    }

    /**
     * Encodes raw bytes or string into Base64URL without padding.
     */
    public static function base64UrlEncode(string $input): string
    {
        return rtrim(strtr(base64_encode($input), '+/', '-_'), '=');
    }

    /**
     * Verifies Ed25519 signature using Sodium or OpenSSL.
     */
    private static function verifySignature(string $signature, string $canonicalJson, string $publicKeyPem): bool
    {
        try {
            if (function_exists('sodium_crypto_sign_verify_detached')) {
                $rawPublicKey = self::extractEd25519RawPublicKey($publicKeyPem);
                if (strlen($rawPublicKey) === 32 && strlen($signature) === 64) {
                    return sodium_crypto_sign_verify_detached($signature, $canonicalJson, $rawPublicKey);
                }
            }

            $pubKeyResource = openssl_pkey_get_public($publicKeyPem);
            if ($pubKeyResource === false) {
                return false;
            }

            // Using algorithm parameter 0 (OPENSSL_ALGO_NONE) for Ed25519 in OpenSSL PHP
            return openssl_verify($canonicalJson, $signature, $pubKeyResource, 0) === 1;
        } catch (\Throwable $e) {
            return false;
        }
    }

    /**
     * Extracts 32-byte raw Ed25519 public key from SPKI PEM format.
     */
    private static function extractEd25519RawPublicKey(string $pem): string
    {
        $cleanPem = str_replace(["\r", "-----BEGIN PUBLIC KEY-----", "-----END PUBLIC KEY-----"], '', $pem);
        $b64 = trim(implode('', explode("\n", $cleanPem)));
        $der = base64_decode($b64);

        return substr($der, -32);
    }
}
