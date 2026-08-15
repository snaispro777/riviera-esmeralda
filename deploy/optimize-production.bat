@echo off
title Riviera Esmeralda - Optimización para Producción
color 0A

echo ========================================================
echo   Riviera Esmeralda - Preparando Entorno de Producción
echo ========================================================
echo.

cd /d "%~dp0.."

echo [1/5] Compilando assets de frontend...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] La compilación de assets con Vite ha fallado.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/5] Creando enlace simbólico de almacenamiento...
php artisan storage:link --force

echo.
echo [3/5] Ejecutando migraciones de base de datos...
php artisan migrate --force

echo.
echo [4/5] Generando caché de configuración, rutas y vistas...
php artisan config:cache
php artisan route:cache
php artisan view:cache

echo.
echo ========================================================
echo   ¡Optimización completada con éxito!
echo ========================================================
echo.
pause
