@echo off
cd /d "%~dp0"
start "" http://localhost:8137/greater-faydark/
python -m http.server 8137
