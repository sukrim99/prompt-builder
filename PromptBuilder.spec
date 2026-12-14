# -*- mode: python ; coding: utf-8 -*-
r"""
PyInstaller specification for Prompt Builder Studio (Windows --onedir).
Build with:
  .venv-desktop\Scripts\pyinstaller.exe --noconfirm --clean PromptBuilder.spec
"""

from PyInstaller.utils.hooks import collect_data_files, collect_dynamic_libs

datas = [
    ('index.html', '.'),
    ('tokens.css', '.'),
    ('styles.css', '.'),
    ('icons.js', '.'),
    ('prompt_catalog.js', '.'),
    ('app.js', '.'),
    ('assets/app.ico', 'assets'),
]
binaries = []

for _pkg in ('webview', 'pythonnet', 'clr_loader'):
    try:
        datas += collect_data_files(_pkg)
    except Exception:
        pass
    try:
        binaries += collect_dynamic_libs(_pkg)
    except Exception:
        pass

hiddenimports = [
    '_cffi_backend',
    'cffi',
    'clr',
    'clr_loader',
    'pythonnet',
    'webview',
    'webview.platforms.edgechromium',
    'webview.platforms.winforms',
    'server',
    'prompt_catalog',
    'telegram_bot',
]

excludes = [
    'tkinter',
    'PyQt5',
    'PyQt6',
    'PySide2',
    'PySide6',
    'numpy',
    'pandas',
    'matplotlib',
    'scipy',
    'pytest',
]

a = Analysis(
    ['desktop_app.py'],
    pathex=['.'],
    binaries=binaries,
    datas=datas,
    hiddenimports=hiddenimports,
    hookspath=[],
    hooksconfig={},
    runtime_hooks=[],
    excludes=excludes,
    noarchive=False,
    optimize=0,
)

pyz = PYZ(a.pure)

exe = EXE(
    pyz,
    a.scripts,
    [],
    exclude_binaries=True,
    name='PromptBuilder',
    debug=False,
    bootloader_ignore_signals=False,
    strip=False,
    upx=False,
    console=False,
    disable_windowed_traceback=False,
    argv_emulation=False,
    target_arch=None,
    codesign_identity=None,
    entitlements_file=None,
    icon='assets/app.ico',
)

coll = COLLECT(
    exe,
    a.binaries,
    a.datas,
    strip=False,
    upx=False,
    upx_exclude=[],
    name='PromptBuilder',
)
