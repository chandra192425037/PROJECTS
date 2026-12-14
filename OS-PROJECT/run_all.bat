@echo off
start "SchedulAI Backend" cmd /k "%~dp0run_backend.bat"
start "SchedulAI Frontend" cmd /k "%~dp0run_frontend.bat"