@echo off
echo =====================================================================
echo    EXTENSIONWATCH - Rapid Frontend Bundler (Powered by Esbuild)
echo =====================================================================
echo.
set ROOT=%~dp0
echo Compiling React TypeScript frontend...
"%ROOT%..\..\..\nodejs\esbuild.exe" "%ROOT%frontend\src\main.tsx" --bundle --format=iife --target=es2020 --alias:react/jsx-runtime="%ROOT%frontend\src\shims\react-jsx-runtime.ts" --alias:react="%ROOT%frontend\src\shims\react.ts" --alias:react-dom/client="%ROOT%frontend\src\shims\react-dom-client.ts" --alias:three="%ROOT%frontend\src\shims\three.ts" --outfile="%ROOT%frontend\public\bundle.js"
if %ERRORLEVEL% EQU 0 (
    echo.
    echo [SUCCESS] Frontend bundle successfully built to frontend\public\bundle.js
) else (
    echo.
    echo [ERROR] Build failed with exit code %ERRORLEVEL%
)
pause
