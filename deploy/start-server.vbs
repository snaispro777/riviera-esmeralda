Set WshShell = CreateObject("WScript.Shell")
Dim scriptDir
scriptDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
Dim appDir
appDir = CreateObject("Scripting.FileSystemObject").GetParentFolderName(scriptDir)

WshShell.CurrentDirectory = appDir
WshShell.Run "cmd /c php artisan serve --host=127.0.0.1 --port=8000", 0, False
