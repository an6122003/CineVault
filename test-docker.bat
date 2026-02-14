@echo off
setlocal enabledelayedexpansion

echo ================================
echo Docker Build Test for LoPhim
echo ================================
echo.

echo Checking Docker status...
docker --version >nul 2>&1
if !ERRORLEVEL! NEQ 0 (
    echo.
    echo ❌ Docker is not installed or not in PATH!
    pause
    exit /b 1
)

echo Checking if Docker daemon is running...
docker info >nul 2>&1
if !ERRORLEVEL! NEQ 0 (
    echo.
    echo ❌ Docker daemon is not running!
    echo Please start Docker Desktop and try again.
    pause
    exit /b 1
)

echo ✓ Docker is ready
echo.

echo Cleaning up old container if it exists...
docker stop lophim-test-container >nul 2>&1
docker rm lophim-test-container >nul 2>&1

echo Building Docker image (with --no-cache to ensure newest code)...
echo This may take a minute...
docker build --no-cache -t lophim-test .
if !ERRORLEVEL! NEQ 0 (
    echo.
    echo ❌ Docker build failed!
    pause
    exit /b 1
)

echo.
echo ✓ Build successful!
echo.

echo Testing the image locally...
echo Starting container on port 8080...
:: Use start /B to run in background
start /B docker run --rm -p 8080:8080 --name lophim-test-container lophim-test

echo Waiting for server to start (15 seconds)...
timeout /t 15 /nobreak >nul

echo.
echo Testing Assets folder...
echo.

:: Define tool paths clearly
set CURL_EXE=C:\Windows\System32\curl.exe
set FINDSTR_EXE=C:\Windows\System32\findstr.exe

echo Testing: http://127.0.0.1:8080/Assets/logo-no-text.webp
"%CURL_EXE%" -I -s http://127.0.0.1:8080/Assets/logo-no-text.webp | "%FINDSTR_EXE%" "HTTP/1.1 200"
if !ERRORLEVEL! EQU 0 (
    echo ✓ logo-no-text.webp is accessible!
) else (
    echo ❌ logo-no-text.webp failed
    echo    Note: Check if the "Server listening" message appeared above.
)

echo.
echo Testing: http://127.0.0.1:8080/Assets/icon.ico
"%CURL_EXE%" -I -s http://127.0.0.1:8080/Assets/icon.ico | "%FINDSTR_EXE%" "HTTP/1.1 200"
if !ERRORLEVEL! EQU 0 (
    echo ✓ icon.ico is accessible!
) else (
    echo ❌ icon.ico failed
)

echo.
echo ================================
echo Test complete!
echo.
echo Open your browser to test:
echo   http://localhost:8080
echo   http://localhost:8080/Assets/logo-no-text.webp
echo.
echo To stop the container:
echo   docker stop lophim-test-container
echo ================================
echo.
pause
