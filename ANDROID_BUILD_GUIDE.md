# LoPhim Android Build & Run Guide

This document provides instructions on how to build the Android application and run it on an emulator or physical device.

## Prerequisites
- **Node.js**: Installed.
- **Java JDK 21**: Installed (Microsoft OpenJDK 21).
- **Android SDK**: Located at `H:\Android SDK`.
- **Android Studio**: Installed for emulator usage and native debugging.

## Standard Development Workflow

### 1. Build the Web Assets
Whenever you change your React code, you must build the web project first:
```powershell
npm run build
```

### 2. Sync to Android Project
Copy the built files from `dist/` to the `android/` folder:
```powershell
npx cap sync
```

### 3. Run on Emulator/Device
You have two main ways to run the app:

#### Option A: Via Android Studio (Recommended)
1. Open the project in Android Studio:
   ```powershell
   npx cap open android
   ```
2. In Android Studio, select your device/emulator in the top toolbar.
3. Click the greenand **Run** (Play) button.

#### Option B: Via Command Line
1. Build the debug APK:
   ```powershell
   cd android
   .\gradlew assembleDebug
   ```
   *The APK will be at: `android\app\build\outputs\apk\debug\app-debug.apk`*

## Troubleshooting

### Java/SDK Environment Issues
If you see errors about `JAVA_HOME` or `ANDROID_HOME` in your terminal, you can temporarily set them in your PowerShell session:
```powershell
$env:JAVA_HOME = "C:\Program Files\Microsoft\jdk-21.0.10.7-hotspot\"
$env:ANDROID_HOME = "H:\Android SDK"
$env:Path = "$env:JAVA_HOME\bin;" + $env:Path
```

### Refreshing the Android Project
If the Android project gets "out of sync" or you add new Capacitor plugins:
```powershell
npx cap sync android
```
