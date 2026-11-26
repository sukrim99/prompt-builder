#Requires -Version 5.1
<#
.SYNOPSIS
    Bootstraps isolated .venv-desktop (pywebview + pyinstaller) and launches Prompt Builder Studio in dev mode.
#>

$ErrorActionPreference = "Stop"
$RepoRoot = Split-Path -Parent $PSScriptRoot
Set-Location $RepoRoot

$VenvDir = Join-Path $RepoRoot ".venv-desktop"
$VenvPython = Join-Path $VenvDir "Scripts\python.exe"

if (-not (Test-Path $VenvPython)) {
    Write-Host "[SETUP] Creating isolated desktop venv at $VenvDir ..." -ForegroundColor Cyan
    & uv venv $VenvDir
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to create .venv-desktop with uv."
    }
}

$prevPref = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& $VenvPython -c "import webview, PyInstaller" *> $null
$probeExit = $LASTEXITCODE
$ErrorActionPreference = $prevPref
if ($probeExit -ne 0) {
    Write-Host "[SETUP] Installing pywebview and pyinstaller into .venv-desktop ..." -ForegroundColor Cyan
    & uv pip install --python $VenvPython pywebview pyinstaller
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to install pywebview/pyinstaller into .venv-desktop."
    }
}

Write-Host "[RUN] Launching Prompt Builder Studio (Dev Mode) ..." -ForegroundColor Green
& $VenvPython (Join-Path $RepoRoot "desktop_app.py") --dev @args
exit $LASTEXITCODE
