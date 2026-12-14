@echo off
start "ReleaseGuard Backend" cmd /k "%~dp0run_backend.bat"
start "ReleaseGuard Frontend" cmd /k "%~dp0run_frontend.bat"