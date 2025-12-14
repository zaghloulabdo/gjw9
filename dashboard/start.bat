@echo off
echo Starting EMSI Analytics Dashboard...
echo.

echo [1/2] Starting Backend...
start "Backend Server" cmd /k "cd backend && npm install && npm start"

timeout /t 3 /nobreak > nul

echo [2/2] Starting Frontend...
start "Frontend Server" cmd /k "cd frontend && npm install && npm run dev"

echo.
echo Both servers are starting...
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
pause

