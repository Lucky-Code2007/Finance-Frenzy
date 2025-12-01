#!/bin/bash

# Fix and Run Finance Frenzy

cd "/Users/lakshyaagarwal/Finance Frenzy"

# Load Node.js
source ~/.nvm/nvm.sh

echo "🔧 Step 1: Installing Expo..."
npm install expo

echo ""
echo "🔧 Step 2: Fixing file limit..."
ulimit -n 65536

echo ""
echo "✅ Ready! Now run:"
echo "   npx expo start"
echo ""

