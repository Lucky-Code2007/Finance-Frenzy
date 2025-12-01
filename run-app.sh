#!/bin/bash

# Finance Frenzy - Run App Script
# This script starts Metro bundler and runs the app

cd "/Users/lakshyaagarwal/Finance Frenzy"

# Source nvm
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Set file limit
ulimit -n 4096

echo "🚀 Starting Finance Frenzy..."
echo ""

# Check if Metro is already running
if lsof -ti:8081 > /dev/null 2>&1; then
    echo "✅ Metro bundler is already running on port 8081"
else
    echo "📦 Starting Metro bundler..."
    npm start > /tmp/metro.log 2>&1 &
    METRO_PID=$!
    echo "   Metro PID: $METRO_PID"
    echo "   Waiting for Metro to start..."
    sleep 8
fi

echo ""
echo "📱 Attempting to run on iOS simulator..."
echo ""

# Try to run on iOS
npm run ios 2>&1

echo ""
echo "If iOS simulator didn't start, you can:"
echo "1. Open Xcode and start a simulator manually"
echo "2. Then run: npm run ios"
echo "3. Or use Expo: npx expo start"

