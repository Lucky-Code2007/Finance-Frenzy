#!/bin/bash

# Finance Frenzy - Simple Run Script
# Just double-click this file or run: bash RUN_ME.sh

cd "/Users/lakshyaagarwal/Finance Frenzy"

# Load Node.js
export NVM_DIR="$HOME/.nvm"
[ -s "$NVM_DIR/nvm.sh" ] && \. "$NVM_DIR/nvm.sh"

# Fix file limit
ulimit -n 65536

echo "🚀 Starting Finance Frenzy..."
echo ""
echo "Choose an option:"
echo "1. Run on iPhone (requires Expo Go app)"
echo "2. Run on iOS Simulator (requires Xcode)"
echo "3. Run on Android Emulator (requires Android Studio)"
echo ""
read -p "Enter choice (1-3): " choice

case $choice in
  1)
    echo ""
    echo "📱 Starting Expo for iPhone..."
    echo "   Make sure you have Expo Go app installed on your iPhone"
    echo "   Then scan the QR code that appears"
    echo ""
    npx expo start
    ;;
  2)
    echo ""
    echo "🍎 Starting iOS Simulator..."
    npx expo start --ios
    ;;
  3)
    echo ""
    echo "🤖 Starting Android Emulator..."
    npx expo start --android
    ;;
  *)
    echo ""
    echo "Starting Expo (you can choose later)..."
    npx expo start
    ;;
esac

