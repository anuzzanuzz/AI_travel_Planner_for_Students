@echo off
REM AI Travel Planner Setup Script for Windows

echo.
echo =========================================
echo    AI Travel Planner - Setup Script
echo =========================================
echo.

REM Check if Python is installed
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo ✓ Python installed: 
python --version

echo ✓ Node.js installed: 
node --version

echo.
echo =========================================
echo  Setting up Backend...
echo =========================================
echo.

cd ai-travel-planner\backend

REM Create virtual environment
echo Creating Python virtual environment...
python -m venv venv
if %errorlevel% neq 0 (
    echo ERROR: Failed to create virtual environment
    pause
    exit /b 1
)

REM Activate virtual environment
echo Activating virtual environment...
call venv\Scripts\activate.bat

REM Install Python dependencies
echo Installing Python dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo ERROR: Failed to install Python dependencies
    pause
    exit /b 1
)

REM Copy .env file
echo Setting up environment variables...
if not exist .env (
    copy .env.example .env
    echo Created .env file - please add your API keys!
    echo.
    echo Please edit ai-travel-planner\backend\.env and add:
    echo   - GEMINI_API_KEY=your_key_here
    echo   - WEATHER_API_KEY=your_key_here
    echo.
    pause
) else (
    echo .env file already exists
)

cd ..

echo.
echo =========================================
echo  Setting up Frontend...
echo =========================================
echo.

cd frontend

REM Install npm dependencies
echo Installing Node.js dependencies...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install npm dependencies
    pause
    exit /b 1
)

cd ..\..

echo.
echo =========================================
echo      Setup Complete! 
echo =========================================
echo.
echo Next steps:
echo 1. Edit ai-travel-planner\backend\.env with your API keys
echo 2. Run these commands in separate terminals:
echo.
echo    Terminal 1 (Backend):
echo    cd ai-travel-planner\backend
echo    venv\Scripts\activate
echo    python app.py
echo.
echo    Terminal 2 (Frontend):
echo    cd ai-travel-planner\frontend
echo    npm run dev
echo.
echo 3. Open http://localhost:5173 in your browser
echo.
pause
