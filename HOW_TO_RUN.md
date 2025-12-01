# 🚀 How to Run Finance Frenzy on Your Mac

## Quick Answer: Use Expo (Easiest Method)

### Step 1: Open Terminal
Press `Cmd + Space`, type "Terminal", and press Enter.

### Step 2: Navigate to Project
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
```

### Step 3: Load Node.js
```bash
source ~/.nvm/nvm.sh
```

### Step 4: Start Expo
```bash
npx expo start
```

### Step 5: Choose How to Run
You'll see a menu. Press:
- **`i`** - Run on iOS Simulator (requires Xcode)
- **`a`** - Run on Android Emulator (requires Android Studio)
- **Scan QR code** - Run on your phone with Expo Go app

---

## Method 1: Run on iOS Simulator (Mac Only)

### Prerequisites
1. Install Xcode from the App Store (free, but large ~10GB)
2. Open Xcode once to accept license
3. Install Command Line Tools: `xcode-select --install`

### Steps
```bash
# 1. Open Terminal and navigate
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh

# 2. Start Metro bundler (in one terminal)
npm start

# 3. Open another terminal and run:
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
npm run ios
```

**OR use Expo (easier):**
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
npx expo start
# Then press 'i' for iOS simulator
```

---

## Method 2: Run on Your iPhone (Easiest!)

### Steps
1. **Install Expo Go** on your iPhone from the App Store (free)

2. **In Terminal:**
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
npx expo start
```

3. **Scan the QR code** that appears with:
   - iPhone: Use the Camera app (it will open Expo Go)
   - Or open Expo Go app and scan the QR code

4. The app will load on your phone! 📱

---

## Method 3: Run on Android Emulator

### Prerequisites
1. Install Android Studio
2. Set up an Android Virtual Device (AVD)
3. Start the emulator

### Steps
```bash
cd "/Users/lakshyaagarwal/Finance Frenzy"
source ~/.nvm/nvm.sh
npx expo start
# Then press 'a' for Android
```

---

## ⚡ Quickest Way Right Now

**Copy and paste this into Terminal:**

```bash
cd "/Users/lakshyaagarwal/Finance Frenzy" && source ~/.nvm/nvm.sh && npx expo start
```

Then:
- If you have an iPhone: Install Expo Go app and scan the QR code
- If you want iOS Simulator: Press `i` (requires Xcode)
- If you want Android: Press `a` (requires Android Studio)

---

## 🎯 Recommended: Use Your Phone

The **easiest way** is to run it on your iPhone:

1. Install **Expo Go** from App Store
2. Run: `npx expo start` in Terminal
3. Scan QR code with your phone
4. Done! ✅

---

## Troubleshooting

### "Command not found: npx"
Make sure you ran: `source ~/.nvm/nvm.sh`

### "Expo not found"
It will install automatically when you run `npx expo start`

### "iOS Simulator not found"
Install Xcode from App Store, or use your phone with Expo Go instead

### "Metro bundler errors"
Try: `npm start -- --reset-cache`

---

## Summary

**Easiest:** Use your iPhone with Expo Go app
**Fastest:** Run `npx expo start` and press `i` for iOS simulator
**Most Control:** Install Xcode and use `npm run ios`

