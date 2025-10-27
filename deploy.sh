#!/bin/bash

echo "🚀 Starting Firebase deployment for Financial Friend AI..."

# Step 1: Install Functions dependencies
echo "📦 Installing Firebase Functions dependencies..."
cd functions
npm install
cd ..

# Step 2: Build React frontend
echo "🔨 Building React frontend..."
npm run build

# Step 3: Copy build to correct directory for Firebase Hosting
echo "📁 Preparing build directory..."
# The build goes to dist/public by default from vite config
# Firebase hosting expects it in just 'dist'
if [ -d "dist/public" ]; then
  mkdir -p dist_temp
  cp -r dist/public/* dist_temp/
  rm -rf dist
  mv dist_temp dist
  echo "✅ Build files moved to dist/ for Firebase hosting"
else
  echo "❌ Build directory not found - run 'npm run build' first"
  exit 1
fi

# Step 4: Deploy to Firebase
echo "🌐 Deploying to Firebase..."
npx firebase deploy

echo "✅ Deployment complete!"
echo "🌍 Your app should be live at: https://financialfriendai-d3168.web.app"
echo "🔗 API endpoint: https://your-region-your-project.cloudfunctions.net/api"