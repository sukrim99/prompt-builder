@echo off
setlocal EnableExtensions EnableDelayedExpansion
title Prompt Builder - Telegram Bot Service

:: Ensure we run inside the project directory
cd /d "%~dp0"

:: Prepend local tool directories BEFORE WindowsApps
set "PATH=%USERPROFILE%\.local\bin;%LOCALAPPDATA%\agy\bin;%LOCALAPPDATA%\uv\bin;%PATH%"

echo.
echo  ================================================================
echo   PROMPT BUILDER - TELEGRAM BOT SERVICE LAUNCHER
echo  ================================================================
echo.

:: -----------------------------------------------------------------
:: 1. Multi-Tier Python Runtime Discovery
:: -----------------------------------------------------------------
set "PY_CMD="

if exist "%USERPROFILE%\.local\bin\python.exe" (
    "%USERPROFILE%\.local\bin\python.exe" -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD="%USERPROFILE%\.local\bin\python.exe""
        goto :launch
    )
)

where uv >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    uv run python -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD=uv run python"
        goto :launch
    )
)

where py >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    py -3 -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD=py -3"
        goto :launch
    )
)

where python >nul 2>nul
if %ERRORLEVEL% EQU 0 (
    python -c "import sys" >nul 2>nul
    if !ERRORLEVEL! EQU 0 (
        set "PY_CMD=python"
        goto :launch
    )
)

for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*" "%ProgramFiles%\Python3*" "C:\Python3*") do (
    if exist "%%~fD\python.exe" (
        "%%~fD\python.exe" -c "import sys" >nul 2>nul
        if !ERRORLEVEL! EQU 0 (
            set "PY_CMD="%%~fD\python.exe""
            goto :launch
        )
    )
)

echo  [ERROR] Tidak ditemukan runtime Python 3 atau uv yang aktif di sistem ini.
pause
exit /b 1

:launch
echo  [OK] Python Runtime : !PY_CMD!
echo  [OK] Starting Bot   : telegram_bot.py
echo  ----------------------------------------------------------------
echo  Tekan Ctrl+C untuk menghentikan bot.
echo.

!PY_CMD! "%~dp0telegram_bot.py" %*
set "EXIT_CODE=!ERRORLEVEL!"

if !EXIT_CODE! NEQ 0 (
    echo.
    echo  [WARN] Telegram bot berhenti dengan kode keluar !EXIT_CODE!.
    pause
)

endlocal
