@echo off
echo ==============================================================================
echo [ReCall AI] Terminating local ports (8080 and 3000)...
echo ==============================================================================
powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 8080,3000 -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }; Write-Host 'Ports 8080 and 3000 terminated.'"
echo Done.
pause
