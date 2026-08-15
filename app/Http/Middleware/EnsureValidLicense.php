<?php

namespace App\Http\Middleware;

use App\Services\LicenseService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureValidLicense
{
    /**
     * Nombres o patrones de rutas excluidos del bloqueo.
     *
     * @var array<int, string>
     */
    protected array $exceptRoutes = [
        'license.expired',
        'license.activate',
        'license.installation_id',
        'settings.license',
        'logout',
        'login',
    ];

    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $routeName = $request->route()?->getName();
        $path = $request->path();

        // Permitir durante la ejecución de pruebas a menos que la prueba deshabilite el bypass
        if (app()->runningUnitTests() && config('license.bypass_in_tests', true)) {
            return $next($request);
        }


        // Si la ruta está explícitamente exceptuada
        if ($routeName && in_array($routeName, $this->exceptRoutes, true)) {
            // Caso especial: si la licencia está ACTIVA o VIGENTE e intenta entrar a /license/expired, redirigir a dashboard
            if ($routeName === 'license.expired') {
                $status = LicenseService::getStatus();
                if (! $status->toArray()['isBlocked']) {
                    return redirect()->route('dashboard');
                }
            }   

            return $next($request);
        }

        $status = LicenseService::getStatus();

        // Si la licencia está bloqueada (EXPIRED, INVALID, NOT_CONFIGURED)
        if ($status->toArray()['isBlocked']) {
            if ($request->wantsJson() && ! $request->header('X-Inertia')) {
                return response()->json([
                    'message' => 'Acceso restringido por licencia vencida o no configurada.',
                    'license_state' => $status->state,
                    'redirect' => route('license.expired'),
                ], 403);
            }

            return redirect()->route('license.expired');
        }

        return $next($request);
    }
}
