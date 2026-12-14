@echo off
start "TriageMind Backend" cmd /k "%~dp0run_backend.bat"
start "TriageMind Frontend" cmd /k "%~dp0run_frontend.bat"