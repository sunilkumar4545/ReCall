@echo off
echo ==============================================================================
echo [ReCall AI] Starting Local Frontend (Vite Dev Server on http://localhost:3000)
echo ==============================================================================
cd /d "%~dp0frontend"
npm run dev
pause
