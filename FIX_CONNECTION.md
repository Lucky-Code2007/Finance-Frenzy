# 🔧 Fix: localhost Connection Refused

## Problem
Metro bundler isn't running, so `localhost:8081` refuses connections.

## Solution

### Step 1: Fix File Limit Issue

The "too many open files" error needs to be fixed. Run this in your terminal:

```bash
ulimit -n 65536
```

### Step 2: Start Metro Bundler

**Option A: Use the script I created**
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
bash start-metro.sh
```

**Option B: Manual start**
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
ulimit -n 65536
npm start
```

### Step 3: Wait for Metro to Start

You should see:
```
Welcome to Metro v0.80.12
Fast - Scalable - Integrated
```

Then Metro will be available at: **http://localhost:8081**

## ⚠️ Important: Missing Native Folders

Your project is missing the `ios/` and `android/` folders. This means:

1. **Metro can start** (for development server)
2. **But the app can't run** without these folders

### To Fix This:

**Option 1: Use Expo (Easiest)**
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
npx expo start
```

**Option 2: Generate Native Folders**
You need to initialize the React Native project properly. This is complex - Expo is easier.

## Quick Fix Right Now

Run this in a terminal:

```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
ulimit -n 65536
npm start
```

Then wait ~10 seconds and check: http://localhost:8081/status

If you see JSON output, Metro is running! ✅

