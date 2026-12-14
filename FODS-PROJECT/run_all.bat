@echo off
start "ClimaPulse Backend" cmd /k "%~dp0run_backend.bat"
start "ClimaPulse Frontend" cmd /k "%~dp0run_frontend.bat"
