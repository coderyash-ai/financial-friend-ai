# PowerShell deployment script for Financial Friend AI
Write-Host "🚀 Starting Firebase deployment for Financial Friend AI..." -ForegroundColor Green

# Step 1: Install Functions dependencies
Write-Host "📦 Installing Firebase Functions dependencies..." -ForegroundColor Yellow
Set-Location functions
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install functions dependencies" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit $LASTEXITCODE
}
Set-Location ..

# Step 2: Build React frontend
Write-Host "🔨 Building React frontend..." -ForegroundColor Yellow
npm run build
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to build frontend" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit $LASTEXITCODE
}

# Step 3: Prepare build directory
Write-Host "📁 Preparing build directory..." -ForegroundColor Yellow
if (Test-Path "dist_temp") { 
    Remove-Item "dist_temp" -Recurse -Force 
}

if (Test-Path "dist\public") {
    New-Item -ItemType Directory -Force -Path "dist_temp" | Out-Null
    Copy-Item "dist\public\*" "dist_temp\" -Recurse -Force
    Remove-Item "dist" -Recurse -Force
    Rename-Item "dist_temp" "dist"
    Write-Host "✅ Build files moved to dist/ for Firebase hosting" -ForegroundColor Green
} else {
    Write-Host "❌ Build directory not found - make sure npm run build completed successfully" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

# Step 4: Deploy to Firebase
Write-Host "🌐 Deploying to Firebase..." -ForegroundColor Yellow
npx firebase deploy
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Firebase deployment failed" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit $LASTEXITCODE
}

Write-Host ""
Write-Host "✅ Deployment complete!" -ForegroundColor Green
Write-Host "🌍 Your app should be live at: https://financialfriendai-d3168.web.app" -ForegroundColor Cyan
Write-Host "🔗 API endpoint: https://your-region-your-project.cloudfunctions.net/api" -ForegroundColor Cyan
Read-Host "Press Enter to exit"