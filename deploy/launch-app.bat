@echo off
cd /d "%~dp0.."

:: Comprobar si el puerto 8000 ya está respondiendo
powershell -Command "$t = New-Object System.Net.Sockets.TcpClient; try { $t.Connect('127.0.0.1', 8000); exit 0 } catch { exit 1 }" >nul 2>&1

if %errorlevel% neq 0 (
    :: Iniciar servidor en segundo plano
    wscript.exe "%~dp0start-server.vbs"
    timeout /t 2 /nobreak >nul
)

:: Intentar abrir en Microsoft Edge en modo aplicación (sin barra de navegador)
if exist "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe" --app=http://127.0.0.1:8000
) else if exist "C:\Program Files\Microsoft\Edge\Application\msedge.exe" (
    start "" "C:\Program Files\Microsoft\Edge\Application\msedge.exe" --app=http://127.0.0.1:8000
) else (
    start http://127.0.0.1:8000
)
