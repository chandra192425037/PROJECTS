@echo off
start "NetSentinel Backend" cmd /k "%~dp0run_backend.bat"
start "NetSentinel Frontend" cmd /k "%~dp0run_frontend.bat"