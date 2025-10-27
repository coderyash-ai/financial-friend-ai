#!/bin/bash

# Financial Friend AI - Local Setup Script
echo "🚀 Setting up Financial Friend AI for localhost..."
echo ""

# Check Node.js version
NODE_VERSION=$(node --version 2>/dev/null || echo "not installed")
if [[ $NODE_VERSION == "not installed" ]]; then
    echo "❌ Node.js is not installed. Please install Node.js v18 or higher."
    exit 1
fi

echo "✅ Node.js version: $NODE_VERSION"

# Check npm
NPM_VERSION=$(npm --version 2>/dev/null || echo "not installed")
if [[ $NPM_VERSION == "not installed" ]]; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm version: $NPM_VERSION"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

echo "✅ Dependencies installed successfully"

# Check if .env exists
if [ ! -f ".env" ]; then
    echo "⚠️  No .env file found. Creating one with default values..."
    cp .env.example .env
fi

# Test server startup
echo ""
echo "🧪 Testing server startup..."
timeout 10s npm run dev &
PID=$!
sleep 5

if ps -p $PID > /dev/null; then
    echo "✅ Server started successfully"
    kill $PID
else
    echo "❌ Server failed to start"
    exit 1
fi

echo ""
echo "🎉 Setup complete! You can now run:"
echo "   npm run dev"
echo ""
echo "🌐 The application will be available at: http://localhost:5000"
echo "📱 Both frontend and backend run on the same port"
echo ""
echo "💡 For troubleshooting, check the README.md file"