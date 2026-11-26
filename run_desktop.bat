@echo off
setlocal EnableExtensions
cd /d "%~dp0"

set "DIST_EXE=%~dp0dist\PromptBuilder\PromptBuilder.exe"
if exist "%DIST_EXE%" (
    start "" "%DIST_EXE%" %*
    exit /b 0
)

set "VENV_PYTHONW=%~dp0.venv-desktop\Scripts\pythonw.exe"
if exist "%VENV_PYTHONW%" (
    start "" "%VENV_PYTHONW%" "%~dp0desktop_app.py" %*
    exit /b 0
)

powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0scripts\dev_desktop.ps1" %*
exit /b %ERRORLEVEL%
