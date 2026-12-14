@echo off
start "GridBalance Backend" cmd /k "%~dp0run_backend.bat"
start "GridBalance Frontend" cmd /k "%~dp0run_frontend.bat"
