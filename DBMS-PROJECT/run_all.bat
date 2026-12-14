@echo off
start "QueryMind Backend" cmd /k "%~dp0run_backend.bat"
start "QueryMind Frontend" cmd /k "%~dp0run_frontend.bat"