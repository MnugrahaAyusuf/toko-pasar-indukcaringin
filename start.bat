@echo off
cd /d "%~dp0"

echo ====================================
echo   PasarMaya - Supplier Pasar Induk
echo ====================================
echo.

echo [1/3] Menginstall dependensi backend...
cd backend
call npm install
echo.

echo [2/3] Membangun frontend...
cd ..\frontend
call npx vite build
echo.

echo [3/3] Menjalankan server...
cd ..\backend
start "" http://localhost:3001
node server.js

pause
