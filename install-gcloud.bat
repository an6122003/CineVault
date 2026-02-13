@echo off
echo ================================
echo gcloud CLI Installation Script
echo ================================
echo.

echo This script will:
echo 1. Download gcloud CLI installer
echo 2. Run the installer
echo 3. Initialize gcloud with your project
echo.
pause

echo.
echo Downloading gcloud CLI installer...
powershell -Command "(New-Object Net.WebClient).DownloadFile('https://dl.google.com/dl/cloudsdk/channels/rapid/GoogleCloudSDKInstaller.exe', '%TEMP%\GoogleCloudSDKInstaller.exe')"

if %ERRORLEVEL% NEQ 0 (
    echo.
    echo ❌ Download failed!
    echo.
    echo Please download manually from:
    echo https://cloud.google.com/sdk/docs/install
    echo.
    pause
    exit /b 1
)

echo.
echo ✓ Download complete!
echo.
echo Running installer...
echo.
echo IMPORTANT: During installation:
echo   - Check "Run 'gcloud init'" at the end
echo   - This will configure your project automatically
echo.
pause

start /wait %TEMP%\GoogleCloudSDKInstaller.exe

echo.
echo Installation complete!
echo.
echo ================================
echo Next Steps:
echo ================================
echo.
echo 1. Close this window
echo 2. Open a NEW PowerShell/Command Prompt
echo 3. Run: gcloud --version
echo 4. Run: gcloud config set project gen-lang-client-0324797883
echo 5. Run: gcloud auth login
echo.
echo Then follow CICD-SETUP.md for the rest of the setup!
echo.
pause
