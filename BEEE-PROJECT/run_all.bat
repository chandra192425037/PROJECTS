@echo off
start "BEEE Backend" cmd /k "%~dp0run_backend.bat"
start "BEEE Frontend" cmd /k "%~dp0run_frontend.bat"