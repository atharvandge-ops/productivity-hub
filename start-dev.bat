@echo off
echo Starting Personal Productivity Hub Development Environment...
echo.

echo [1/4] Starting PostgreSQL Database...
docker-compose up -d
timeout /t 5 /nobreak >nul

echo [2/4] Installing Backend Dependencies...
cd backend
call npm install

echo [3/4] Setting up Database...
call npm run db:generate
call npm run db:migrate

echo [4/4] Starting Backend Server...
start "Backend Server" cmd /k "npm run dev"

echo.
echo Backend is starting on http://localhost:5000
echo.
echo To start the frontend:
echo 1. Open a new terminal
echo 2. cd frontend
echo 3. npm install
echo 4. npm run dev
echo.
pause