@echo off
setlocal
set "OVERLAY_ROOT=%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "$root = $env:OVERLAY_ROOT; try { Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:4173/api/usage' -TimeoutSec 2 | Out-Null; exit 0 } catch { Start-Process -FilePath 'node' -ArgumentList 'server.js' -WorkingDirectory $root -WindowStyle Hidden }"
endlocal
