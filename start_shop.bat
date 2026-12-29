@echo off
cd /d "%~dp0"
if exist ".venv\Scripts\python.exe" (
    ".venv\Scripts\python.exe" fire_it_up.py
) else (
    py fire_it_up.py
)
pause
