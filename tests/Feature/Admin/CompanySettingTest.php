<?php

use App\Models\CompanySetting;
use App\Models\User;

test('unauthenticated users cannot view company settings', function () {
    $this->get(route('company.edit'))->assertRedirect(route('login'));
});

test('authenticated user can view company settings page', function () {
    $user = User::factory()->create();

    $response = $this->actingAs($user)->get(route('company.edit'));

    $response->assertStatus(200);
});

test('authenticated user can update company settings', function () {
    $user = User::factory()->create();

    $payload = [
        'name' => 'TURISMO EXPLORA PERU',
        'businessName' => 'TURISMO EXPLORA PERU S.A.C.',
        'ruc' => '20999888777',
        'ownerName' => 'Juan Pérez Explora',
        'businessType' => 'Agencia de Viajes y Transporte',
        'address' => 'Av. El Sol 123, Cusco - Perú',
        'phone' => '(+51) 987 654 321',
        'secondaryPhone' => '(084) 22-3344',
        'email' => 'contacto@exploraperu.com',
        'receiptPolicies' => "- Presentar boleto físico o digital.\n- Tolerancia de 10 minutos.",
    ];

    $response = $this->actingAs($user)
        ->from(route('company.edit'))
        ->patch(route('company.update'), $payload);

    $response->assertRedirect(route('company.edit'))
        ->assertSessionHas('status', 'company-updated');

    $this->assertDatabaseHas('company_settings', [
        'name' => 'TURISMO EXPLORA PERU',
        'business_name' => 'TURISMO EXPLORA PERU S.A.C.',
        'ruc' => '20999888777',
        'owner_name' => 'Juan Pérez Explora',
        'address' => 'Av. El Sol 123, Cusco - Perú',
        'phone' => '(+51) 987 654 321',
        'email' => 'contacto@exploraperu.com',
    ]);
});
