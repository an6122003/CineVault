@echo off
echo ================================
echo Docker Build Test for LoPhim
echo ================================
echo.

echo Checking if Docker is running...
docker info >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Docker is not running!
    echo.
    echo Please start Docker Desktop and run this script again.
    echo.
    echo To start Docker Desktop:
    echo   1. Press Windows key
    echo   2. Type "Docker Desktop"
    echo   3. Click to open
    echo   4. Wait for it to start (whale icon in system tray)
    echo   5. Run this script again
    echo.
    pause
    exit /b 1
)

echo ✓ Docker is running
echo.

echo Building Docker image...
docker build -t lophim-test .
if %ERRORLEVEL% NEQ 0 (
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
start /B docker run --rm -p 8080:8080 --name lophim-test-container lophim-test
timeout /t 5 /nobreak >nul

echo.
echo ✓ Container started!
echo.

echo Testing Assets folder...
echo.
echo Testing: http://localhost:8080/Assets/logo-no-text.webp
curl -I http://localhost:8080/Assets/logo-no-text.webp 2>nul | findstr "200"
if %ERRORLEVEL% EQU 0 (
    echo ✓ logo-no-text.webp is accessible!
) else (
    echo ❌ logo-no-text.webp failed
)

echo.
echo Testing: http://localhost:8080/Assets/icon.ico
curl -I http://localhost:8080/Assets/icon.ico 2>nul | findstr "200"
if %ERRORLEVEL% EQU 0 (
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
