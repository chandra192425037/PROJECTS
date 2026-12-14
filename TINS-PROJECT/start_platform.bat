@echo off
title ExtensionWatch Security Intelligence Platform
echo =====================================================================
echo    EXTENSIONWATCH - BROWSER EXTENSION SECURITY INTELLIGENCE SYSTEM
echo    Academic Final-Year Capstone & Research Publication Project
echo =====================================================================
echo.
echo Starting Flask Backend and Web Application on http://localhost:5000 ...
cd /d "%~dp0backend"
start http://localhost:5000
python app.py
pause
