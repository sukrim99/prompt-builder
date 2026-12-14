#Requires -Version 5.1
<#
.SYNOPSIS
    Builds Prompt Builder Studio standalone Windows desktop distribution (dist\PromptBuilder\PromptBuilder.exe).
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
& $VenvPython -c "import webview, PyInstaller, _cffi_backend, clr" *> $null
$probeExit = $LASTEXITCODE
$ErrorActionPreference = $prevPref
if ($probeExit -ne 0) {
    Write-Host "[SETUP] Installing/repairing pywebview, cffi, and pyinstaller into .venv-desktop ..." -ForegroundColor Cyan
    & uv pip install --python $VenvPython --reinstall-package cffi pywebview pyinstaller
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to install pywebview/pyinstaller into .venv-desktop."
    }
}

$IconPath = Join-Path $RepoRoot "assets\app.ico"
if (-not (Test-Path $IconPath)) {
    Write-Host "[ICON] Generating multi-resolution assets\app.ico ..." -ForegroundColor Cyan
    & $VenvPython (Join-Path $RepoRoot "scripts\generate_icon.py") $IconPath
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to generate assets\app.ico."
    }
}

Write-Host "[BUILD] Running PyInstaller (--onedir) with PromptBuilder.spec ..." -ForegroundColor Cyan
& $VenvPython -m PyInstaller --noconfirm --clean (Join-Path $RepoRoot "PromptBuilder.spec")
if ($LASTEXITCODE -ne 0) {
    throw "PyInstaller build failed with exit code $LASTEXITCODE."
}

$DistExe = Join-Path $RepoRoot "dist\PromptBuilder\PromptBuilder.exe"
if (-not (Test-Path $DistExe)) {
    throw "Build completed but expected binary not found: $DistExe"
}

$CffiBackendPyd = Get-ChildItem (Join-Path $RepoRoot "dist\PromptBuilder\_internal") -Filter "_cffi_backend*.pyd" -ErrorAction SilentlyContinue
if (-not $CffiBackendPyd) {
    throw "Build completed but _cffi_backend*.pyd is missing from dist\PromptBuilder\_internal (pythonnet/clr_loader will fail at runtime)."
}

$SizeMB = [Math]::Round((Get-Item $DistExe).Length / 1MB, 2)
Write-Host "[OK] Built successfully: $DistExe ($SizeMB MB)" -ForegroundColor Green
exit 0
