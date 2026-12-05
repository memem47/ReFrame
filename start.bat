@echo off
cd /d "%~dp0"
start "" http://localhost:8010
python -m http.server 8010 --bind 127.0.0.1
pause
