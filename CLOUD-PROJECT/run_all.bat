@echo off
start "DisasterMesh Backend" cmd /k "%~dp0run_backend.bat"
start "DisasterMesh Frontend" cmd /k "%~dp0run_frontend.bat"
