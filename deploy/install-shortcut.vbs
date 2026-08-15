Set WshShell = CreateObject("WScript.Shell")
Dim fso: Set fso = CreateObject("Scripting.FileSystemObject")

Dim scriptDir
scriptDir = fso.GetParentFolderName(WScript.ScriptFullName)
Dim appDir
appDir = fso.GetParentFolderName(scriptDir)

Dim desktopDir
desktopDir = WshShell.SpecialFolders("Desktop")

Dim shortcutPath
shortcutPath = desktopDir & "\Riviera Esmeralda.lnk"

Dim shortcut
Set shortcut = WshShell.CreateShortcut(shortcutPath)
shortcut.TargetPath = appDir & "\deploy\launch-app.bat"
shortcut.WorkingDirectory = appDir
shortcut.Description = "Sistema de Gestión de Turismo Riviera Esmeralda"

Dim iconPath
iconPath = appDir & "\public\bus.ico"
If fso.FileExists(iconPath) Then
    shortcut.IconLocation = iconPath
End If

shortcut.Save

WScript.Echo "¡Acceso directo 'Riviera Esmeralda' creado exitosamente en el Escritorio!"
