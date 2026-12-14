@echo off
start "RoadGuard Backend" cmd /k "%~dp0run_backend.bat"
start "RoadGuard Frontend" cmd /k "%~dp0run_frontend.bat"
