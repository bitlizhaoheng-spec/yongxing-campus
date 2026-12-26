@echo off
setlocal
cd /d "%~dp0.."
set "BLENDER_DIR=%CD%\.venv\tools\blender-4.5.18-windows-x64"
set "BLENDER_USER_RESOURCES=%BLENDER_DIR%\portable"
if not exist "%BLENDER_DIR%\blender.exe" (
  echo Blender 4.5.18 portable is missing from .venv\tools.
  pause
  exit /b 1
)
if not exist "%BLENDER_USER_RESOURCES%" mkdir "%BLENDER_USER_RESOURCES%"
if /i "%~1"=="rebuild" (
  "%BLENDER_DIR%\blender.exe" -b --factory-startup -t 4 --python-exit-code 1 -P tools\build_gate_walk.py
  if errorlevel 1 exit /b 1
  ".venv\dev\Scripts\python.exe" build.py
  if errorlevel 1 exit /b 1
  ".venv\dev\Scripts\python.exe" tools\bake_walk.py
  if errorlevel 1 exit /b 1
  ".venv\dev\Scripts\python.exe" build.py
  if errorlevel 1 exit /b 1
  exit /b 0
)
if not exist "dist\blender\gate-walk.blend" (
  echo Run tools\gate-walk.cmd rebuild first.
  pause
  exit /b 1
)
start "" "%BLENDER_DIR%\blender.exe" "%CD%\dist\blender\gate-walk.blend"
