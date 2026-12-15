@echo off
title Pamungkas Wedding Catering — Local Server
cd /d "%~dp0"
echo ============================================================
echo   Pamungkas Wedding Catering — Starting Local Server...
echo   Browser akan terbuka di http://127.0.0.1:5173
echo   Tekan Ctrl+C untuk menghentikan server.
echo ============================================================
start "" http://127.0.0.1:5173
npm.cmd run dev -- --port 5173 --host 127.0.0.1
pause
