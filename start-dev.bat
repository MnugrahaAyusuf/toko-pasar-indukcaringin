@echo off
cd /d "%~dp0"

echo ====================================
echo   PasarMaya - Mode Pengembangan
echo ====================================
echo.

echo Menjalankan backend di http://localhost:3001...
cd backend
start "Backend" cmd /c "node server.js"

echo Menjalankan frontend di http://localhost:5173...
cd ..\frontend
start "Frontend" cmd /c "npx vite --host"

echo.
echo Backend: http://localhost:3001
echo Frontend: http://localhost:5173
echo.
pause
