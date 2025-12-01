#!/bin/bash

# Finance Frenzy - Quick Start Script
# Run this script to install Node.js and start the app

echo "🚀 Finance Frenzy - Quick Start"
echo "================================"
echo ""

# Source nvm if it exists
if [ -s "$HOME/.nvm/nvm.sh" ]; then
    echo "📦 Found nvm, loading..."
    export NVM_DIR="$HOME/.nvm"
    [ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"
    
    # Check if Node.js is installed via nvm
    if ! command -v node &> /dev/null; then
        echo "📥 Installing Node.js LTS via nvm..."
        nvm install --lts
        nvm use --lts
    fi
fi

# Check if Node.js is now available
if command -v node &> /dev/null; then
    echo "✅ Node.js: $(node --version)"
    echo "✅ npm: $(npm --version)"
    echo ""
    
    # Install dependencies
    echo "📦 Installing project dependencies..."
    npm install
    
    if [ $? -eq 0 ]; then
        echo ""
        echo "✅ Setup complete!"
        echo ""
        echo "🎮 Starting Metro Bundler..."
        echo "   Metro will run on: http://localhost:8081"
        echo ""
        echo "📱 Next steps:"
        echo "   - Open another terminal and run: npm run ios (for iOS)"
        echo "   - Or run: npm run android (for Android)"
        echo "   - Or use Expo: npx expo start"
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
    echo "Please install Node.js manually:"
    echo ""
    echo "1. Download from: https://nodejs.org/"
    echo "2. Install the .pkg file"
    echo "3. Restart terminal and run: npm install && npm start"
    echo ""
    echo "OR if you have Homebrew:"
    echo "   brew install node"
    echo ""
    exit 1
fi

