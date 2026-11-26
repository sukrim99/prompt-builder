@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Prompt Builder Enterprise - Antigravity Local Server

:: Ensure we run inside the project directory regardless of where run.bat was clicked
cd /d "%~dp0"

:: Prepend local tool directories BEFORE WindowsApps so real Python and Antigravity CLI win
set "PATH=%USERPROFILE%\.local\bin;%LOCALAPPDATA%\agy\bin;%LOCALAPPDATA%\uv\bin;%PATH%"

echo.
echo  ================================================================
echo   PROMPT BUILDER ENTERPRISE - LOCAL SERVER LAUNCHER
echo   Design System: Linear / Geist Dark Studio (UI/UX Pro Max)
echo  ================================================================
echo.

:: -----------------------------------------------------------------
:: 1. Detect Antigravity CLI (agy.exe) status for user feedback
:: -----------------------------------------------------------------
set "AGY_FOUND="
if exist "%LOCALAPPDATA%\agy\bin\agy.exe" (
    set "AGY_FOUND=%LOCALAPPDATA%\agy\bin\agy.exe"
) else (
    for /f "delims=" %%A in ('where agy.exe 2^>nul') do (
        if not defined AGY_FOUND set "AGY_FOUND=%%A"
    )
)

if defined AGY_FOUND (
    echo  [OK] Antigravity CLI Engine : !AGY_FOUND!
) else (
    echo  [INFO] Antigravity CLI not found in PATH - Local 5-Pillar Heuristic Engine active.
)

:: -----------------------------------------------------------------
:: 2. Check if port 8080 is already listening (prevent conflict)
:: -----------------------------------------------------------------
netstat -ano 2>nul | findstr /R /C:":8080 .*LISTENING" >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    echo  [OK] Server is already running on http://localhost:8080
    echo  [INFO] Opening http://localhost:8080 in your default browser...
    start "" "http://localhost:8080"
    timeout /t 3 >nul
    exit /b 0
)

:: -----------------------------------------------------------------
:: 3. Multi-Tier Python Runtime Discovery (Bypasses WindowsApps Stub)
:: -----------------------------------------------------------------
set "PY_CMD="

:: Tier 1: Direct ~/.local/bin/python.exe (uv-managed standalone Python)
if exist "%USERPROFILE%\.local\bin\python.exe" (
    "%USERPROFILE%\.local\bin\python.exe" -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD="%USERPROFILE%\.local\bin\python.exe""
        goto :launch
    )
)

:: Tier 2: uv run python
where uv >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    uv run python -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD=uv run python"
        goto :launch
    )
)

if exist "%USERPROFILE%\.local\bin\uv.exe" (
    "%USERPROFILE%\.local\bin\uv.exe" run python -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD="%USERPROFILE%\.local\bin\uv.exe" run python"
        goto :launch
    )
)

if exist "%LOCALAPPDATA%\uv\bin\uv.exe" (
    "%LOCALAPPDATA%\uv\bin\uv.exe" run python -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD="%LOCALAPPDATA%\uv\bin\uv.exe" run python"
        goto :launch
    )
)

:: Tier 3: Windows Python Launcher (py -3)
where py >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    py -3 -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD=py -3"
        goto :launch
    )
)

:: Tier 4: Standard python in PATH (verified to not be the Microsoft Store stub)
where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    python -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD=python"
        goto :launch
    )
)

:: Tier 5: Common Windows Python installation directories
for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*" "%ProgramFiles%\Python3*" "C:\Python3*") do (
    if exist "%%~fD\python.exe" (
        "%%~fD\python.exe" -c "import sys" >nul 2>nul
        if !ERRORLEVEL! EQU 0 (
            set "PY_CMD="%%~fD\python.exe""
            goto :launch
        )
    )
)

echo.
echo  [ERROR] Tidak ditemukan runtime Python 3 atau uv yang aktif di sistem ini.
echo  Solusi cepat:
echo    1. Pastikan "%USERPROFILE%\.local\bin\python.exe" atau "uv" terpasang, ATAU
echo    2. Install Python 3 dari https://www.python.org/downloads/
echo.
pause
exit /b 1

:launch
echo  [OK] Python Runtime         : !PY_CMD!
echo  [OK] Starting Workbench     : http://localhost:8080
echo  ----------------------------------------------------------------
echo  Tekan Ctrl+C untuk menghentikan server.
echo  Tip: Jalankan "run.bat --telegram" untuk meluncurkan Server + Telegram Bot.
echo.

!PY_CMD! "%~dp0server.py" %*
set "EXIT_CODE=!ERRORLEVEL!"

if !EXIT_CODE! NEQ 0 (
    echo.
    echo  [WARN] Server berhenti dengan kode keluar !EXIT_CODE!.
    pause
)

endlocal
