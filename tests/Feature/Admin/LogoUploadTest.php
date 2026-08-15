<?php

use App\Models\User;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\File;

test('unauthenticated users cannot upload logo', function () {
    $this->post(route('logo.upload'), [])->assertRedirect(route('login'));
});

test('admin can upload a valid png logo', function () {
    $admin = User::factory()->create();

    $logoFile = UploadedFile::fake()->create('custom-logo.png', 300, 'image/png');

    $response = $this->actingAs($admin)
        ->from(route('dashboard'))
        ->post(route('logo.upload'), [
            'logo' => $logoFile,
        ]);

    $response->assertRedirect(route('dashboard'))
        ->assertSessionHas('success', 'Logo de la aplicación actualizado correctamente.');

    $uploadedPath = public_path('app-logo.png');
    expect(File::exists($uploadedPath))->toBeTrue();

    // Clean up test file
    @unlink($uploadedPath);
});

test('validation rejects invalid file types for logo upload', function () {
    $admin = User::factory()->create();

    $invalidFile = UploadedFile::fake()->create('document.pdf', 500, 'application/pdf');

    $response = $this->actingAs($admin)->post(route('logo.upload'), [
        'logo' => $invalidFile,
    ]);

    $response->assertSessionHasErrors(['logo']);
});

test('validation rejects non-png image files like jpg for logo upload', function () {
    $admin = User::factory()->create();

    $jpgFile = UploadedFile::fake()->create('custom-logo.jpg', 300, 'image/jpeg');

    $response = $this->actingAs($admin)->post(route('logo.upload'), [
        'logo' => $jpgFile,
    ]);

    $response->assertSessionHasErrors(['logo']);
});

test('validation rejects oversized logo images above 2MB', function () {
    $admin = User::factory()->create();

    $oversizedFile = UploadedFile::fake()->create('big-logo.png', 3000, 'image/png'); // 3MB

    $response = $this->actingAs($admin)->post(route('logo.upload'), [
        'logo' => $oversizedFile,
    ]);

    $response->assertSessionHasErrors(['logo']);
});
