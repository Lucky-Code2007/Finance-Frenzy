# Quick Start Guide

## ⚠️ Important: Node.js Required

You need to install Node.js first before running this app.

**Install Node.js:**
1. Go to https://nodejs.org/
2. Download and install Node.js (v18 or higher)
3. Restart your terminal after installation

## Option 1: Run as React Native Mobile App (Recommended)

### Initial Setup (One-time)

```bash
# 1. Install Node.js from https://nodejs.org/ (if not already installed)

# 2. Navigate to project directory
cd "/Users/lakshyaagarwal/Finance Frenzy"

# 3. Install dependencies
npm install

# 4. Initialize React Native project structure
# This will create ios/ and android/ folders
npx react-native init FinanceFrenzyTemp --skip-install
# Then copy ios/ and android/ folders to your project
# OR use Expo (easier setup) - see Option 2 below
```

### Running the App

**For iOS (Mac only):**
```bash
cd ios && pod install && cd ..
npm run ios
```

**For Android:**
```bash
# Make sure Android emulator is running first
npm run android
```

## Option 2: Use Expo (Easier - Runs on Phone/Simulator)

Expo makes it easier to run React Native apps without native setup.

### Setup with Expo:

1. Install Expo CLI:
```bash
npm install -g expo-cli
```

2. Install dependencies:
```bash
npm install
```

3. Start Expo:
```bash
npx expo start
```

4. Scan QR code with Expo Go app on your phone, or press `i` for iOS simulator, `a` for Android emulator.

## Option 3: Run in Web Browser (Requires React Native Web)

If you want to run it in a browser, we need to add React Native Web support:

```bash
# Install web dependencies
npm install react-native-web react-dom @expo/metro-runtime

# Add webpack config (would need to create webpack.config.js)
# Then run with a web server
```

**Note:** This requires additional configuration. The mobile app experience is recommended.

## Current Status

✅ All source code is ready
✅ TypeScript configuration complete
✅ All screens and components created
❌ Native iOS/Android folders need to be generated
❌ Node.js needs to be installed

## Next Steps

1. **Install Node.js** from https://nodejs.org/
2. **Install dependencies**: `npm install`
3. **Set up native project** (use Expo for easiest setup, or generate with `react-native init`)
4. **Run the app** on simulator/emulator

The Metro bundler will run on **localhost:8081** and serve your JavaScript code to the mobile app.

