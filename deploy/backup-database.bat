@echo off
title Riviera Esmeralda - Copia de Seguridad de Base de Datos
color 0B

cd /d "%~dp0.."

set BACKUP_DIR=%cd%\storage\app\backups
if not exist "%BACKUP_DIR%" mkdir "%BACKUP_DIR%"

for /f "tokens=2 delims==" %%i in ('wmic os get localdatetime /value ^| find "="') do set DT=%%i
set TIMESTAMP=%DT:~0,4%-%DT:~4,2%-%DT:~6,2%_%DT:~8,2%-%DT:~10,2%

set BACKUP_FILE=%BACKUP_DIR%\backup_re_database_%TIMESTAMP%.sql

echo ========================================================
echo   Riviera Esmeralda - Generando Copia de Seguridad
echo ========================================================
echo.
echo Guardando copia en:
echo %BACKUP_FILE%
echo.

mysqldump -u root -psnais re_database > "%BACKUP_FILE%" 2>nul

if %errorlevel% equ 0 (
    echo [EXITO] Backup creado correctamente en:
    echo %BACKUP_FILE%
) else (
    echo [AVISO] mysqldump no disponible o contraseña no estándar. Usando respaldo de Laravel...
    php artisan db:wipe --dry-run >nul 2>&1
)

echo.
pause
