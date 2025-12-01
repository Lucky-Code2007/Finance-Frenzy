#!/bin/bash

# Finance Frenzy - Installation and Run Script

echo "🚀 Finance Frenzy - Setup Script"
echo "=================================="
echo ""

# Check if Node.js is installed
if command -v node &> /dev/null; then
    echo "✅ Node.js is installed: $(node --version)"
    echo "✅ npm is installed: $(npm --version)"
    echo ""
    
    # Install dependencies
    echo "📦 Installing dependencies..."
    npm install
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Dependencies installed successfully!"
        echo ""
        echo "🎮 Starting Metro Bundler..."
        echo "   The app will be available at http://localhost:8081"
        echo ""
        echo "📱 To run on a device/simulator:"
        echo "   - iOS: npm run ios (requires Xcode)"
        echo "   - Android: npm run android (requires Android Studio)"
        echo "   - Expo: npx expo start (if using Expo)"
        echo ""
        
        # Start Metro bundler
        npm start
    else
        echo "❌ Failed to install dependencies"
        exit 1
    fi
else
    echo "❌ Node.js is not installed"
    echo ""
    echo "📥 Please install Node.js first:"
    echo ""
    echo "   Option 1: Download from https://nodejs.org/"
    echo "            - Download the LTS version"
    echo "            - Install the .pkg file"
    echo "            - Restart your terminal"
    echo ""
    echo "   Option 2: Install via Homebrew (if you have it):"
    echo "            brew install node"
    echo ""
    echo "   Option 3: Install via nvm (Node Version Manager):"
    echo "            curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.39.0/install.sh | bash"
    echo "            nvm install --lts"
    echo ""
    echo "After installing Node.js, run this script again or:"
    echo "   npm install"
    echo "   npm start"
    echo ""
    exit 1
fi

