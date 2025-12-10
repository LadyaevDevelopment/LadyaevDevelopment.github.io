@echo off
echo ========================================
echo  Propositional Calculus Prover - PWA
echo ========================================
echo.
echo Starting HTTP server...
echo Open your browser and navigate to:
echo http://localhost:8000
echo.
echo Press Ctrl+C to stop the server
echo.

REM Try Python 3
python -m http.server 8000 2>nul
if %errorlevel% neq 0 (
    REM Try Python 2
    python -m SimpleHTTPServer 8000 2>nul
    if %errorlevel% neq 0 (
        echo Error: Python is not installed or not in PATH
        echo.
        echo Please install Python from https://www.python.org/
        echo Or use another HTTP server like http-server (npm install -g http-server)
        pause
    )
)
