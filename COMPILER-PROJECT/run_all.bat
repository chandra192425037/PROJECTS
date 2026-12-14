@echo off
start "PromptShield Backend" cmd /k "%~dp0run_backend.bat"
start "PromptShield Frontend" cmd /k "%~dp0run_frontend.bat"