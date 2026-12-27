@echo off
setlocal
cd /d "%~dp0"
chcp 65001 >nul
title Yongxing 2018 - Campus Room
python -B -X utf8 -c "import sys, aiohttp; assert sys.version_info >= (3,11)" 2>nul
if errorlevel 1 (
  echo This host needs Python 3.11+ and aiohttp. See room README.
  pause
  exit /b 1
)
python -B -X utf8 -u launcher.py
if errorlevel 1 pause
endlocal
