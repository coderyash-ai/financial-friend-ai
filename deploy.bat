@echo off
echo Starting Firebase deployment for Financial Friend AI...

echo Installing Firebase Functions dependencies...
cd functions
npm install
if %ERRORLEVEL% neq 0 (
    echo Failed to install functions dependencies
    pause
    exit /b %ERRORLEVEL%
)
cd ..

echo Building React frontend...
npm run build
if %ERRORLEVEL% neq 0 (
    echo Failed to build frontend
    pause
    exit /b %ERRORLEVEL%
)

echo Preparing build directory...
if exist dist_temp rmdir /s /q dist_temp
if exist dist\public (
    mkdir dist_temp
    xcopy dist\public\* dist_temp\ /E /I /Y
    rmdir /s /q dist
    ren dist_temp dist
    echo Build files moved to dist/ for Firebase hosting
) else (
    echo Build directory not found - make sure npm run build completed successfully
    pause
    exit /b 1
)

echo Deploying to Firebase...
npx firebase deploy
if %ERRORLEVEL% neq 0 (
    echo Firebase deployment failed
    pause
    exit /b %ERRORLEVEL%
)

echo.
echo Deployment complete!
echo Your app should be live at: https://financialfriendai-d3168.web.app
echo API endpoint: https://your-region-your-project.cloudfunctions.net/api
pause