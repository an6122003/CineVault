@echo off
echo ================================
echo Testing Docker Build for Cloud Run
echo ================================
echo.

echo Step 1: Building Docker image...
docker build -t lophim-test .
if %ERRORLEVEL% NEQ 0 (
    echo ERROR: Docker build failed!
    pause
    exit /b 1
)
echo ✓ Build successful
echo.

echo Step 2: Starting container...
start /B docker run --rm -p 8080:8080 --name lophim-test-container lophim-test
timeout /t 3 /nobreak >nul
echo ✓ Container started
echo.

echo Step 3: Testing Assets folder...
curl -I http://localhost:8080/Assets/logo.webp
echo.

echo Step 4: Testing logo-no-text...
curl -I http://localhost:8080/Assets/logo-no-text.webp
echo.

echo ================================
echo Test complete!
echo.
echo If you see "200 OK" above, the Assets are working correctly.
echo You can now deploy to Cloud Run with confidence.
echo.
echo To stop the test container:
echo   docker stop lophim-test-container
echo ================================
pause
