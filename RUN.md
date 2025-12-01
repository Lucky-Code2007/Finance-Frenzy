# How to Run Finance Frenzy

## Prerequisites Installation

### 1. Install Node.js
Download and install Node.js (v18 or higher) from: https://nodejs.org/

After installation, verify:
```bash
node --version
npm --version
```

### 2. Install React Native CLI (Optional but recommended)
```bash
npm install -g react-native-cli
```

### 3. For iOS Development (Mac only)
- Install Xcode from the App Store
- Install CocoaPods: `sudo gem install cocoapods`

### 4. For Android Development
- Install Android Studio
- Set up Android SDK and emulator
- Add Android environment variables to your shell profile

## Running the App

### Step 1: Install Dependencies
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
npm install
```

### Step 2: For iOS
```bash
# Install iOS dependencies
cd ios && pod install && cd ..

# Start Metro bundler (in one terminal)
npm start

# Run on iOS simulator (in another terminal)
npm run ios
```

### Step 3: For Android
```bash
# Start Metro bundler (in one terminal)
npm start

# Run on Android emulator (in another terminal)
# Make sure you have an Android emulator running first
npm run android
```

## Metro Bundler (Development Server)

The Metro bundler runs on **localhost:8081** by default. You can access it at:
- http://localhost:8081

This is the JavaScript bundler that serves your React Native code to the app.

## Troubleshooting

### If you get "command not found: npm"
- Node.js is not installed or not in your PATH
- Install Node.js from https://nodejs.org/
- Restart your terminal after installation

### If you get Metro bundler errors
- Clear cache: `npm start -- --reset-cache`
- Delete node_modules and reinstall: `rm -rf node_modules && npm install`

### If iOS build fails
- Make sure Xcode is installed
- Run `cd ios && pod install && cd ..`
- Open Xcode and build once: `open ios/*.xcworkspace`

### If Android build fails
- Make sure Android Studio is installed
- Set up Android SDK
- Create an Android Virtual Device (AVD) in Android Studio
- Make sure emulator is running before `npm run android`

## Quick Start (After Prerequisites)

```bash
# 1. Install dependencies
npm install

# 2. Start Metro bundler
npm start

# 3. In a new terminal, run on your preferred platform:
npm run ios      # For iOS
# OR
npm run android  # For Android
```

## Note

React Native apps run on **mobile simulators/emulators**, not in a web browser. You'll need either:
- **iOS Simulator** (Mac only, requires Xcode)
- **Android Emulator** (requires Android Studio)

The Metro bundler (localhost:8081) is the development server that serves your JavaScript code to the mobile app.

