<?php

namespace App\Http\Controllers;

use App\Services\InstallationIdentityService;
use App\Services\LicenseService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class LicenseController extends Controller
{
    /**
     * Muestra la pantalla de licencia vencida o bloqueada.
     */
    public function expired(): Response
    {
        $status = LicenseService::getStatus(true);

        return Inertia::render('license/Expired', [
            'licenseStatus' => $status->toArray(),
            'contact' => [
                'name' => config('license.contact_name'),
                'phone' => config('license.contact_phone'),
            ],
        ]);
    }

    /**
     * Muestra la pantalla de administración de licencia en Configuración.
     */
    public function settings(): Response
    {
        $status = LicenseService::getStatus(true);

        return Inertia::render('settings/License', [
            'licenseStatus' => $status->toArray(),
            'contact' => [
                'name' => config('license.contact_name'),
                'phone' => config('license.contact_phone'),
            ],
        ]);
    }

    /**
     * Procesa la activación de un código de renovación.
     */
    public function activate(Request $request): RedirectResponse
    {
        $request->validate([
            'license_code' => ['required', 'string', 'max:8192'],
        ], [
            'license_code.required' => 'Debe ingresar un código de licencia.',
            'license_code.max' => 'El código ingresado excede el tamaño máximo permitido.',
        ]);

        $result = LicenseService::activate(
            $request->input('license_code'),
            $request->user()?->id,
            $request->ip()
        );

        if ($result['success']) {
            return redirect()->route('dashboard')->with('success', $result['message']);
        }

        return back()->withErrors(['license_code' => $result['message']]);
    }

    /**
     * Retorna el identificador de instalación en JSON.
     */
    public function getInstallationId(): JsonResponse
    {
        return response()->json([
            'installationId' => InstallationIdentityService::getInstallationId(),
        ]);
    }
}
