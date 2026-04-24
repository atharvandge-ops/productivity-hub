@echo off
echo Starting Frontend Development Server...
echo.

cd frontend
echo Installing dependencies...
call npm install

echo Starting React development server...
call npm run dev