# Finance Frenzy - Financial Life Simulator

A BitLife-inspired mobile game focused on financial literacy, generational wealth, and long-term financial planning.

## Tech Stack

- React Native + TypeScript
- Zustand for state management
- React Navigation for routing
- AsyncStorage for local persistence
- yfinance integration for real stock data

## Getting Started

```bash
# Install dependencies
npm install

# Run on iOS
npm run ios

# Run on Android
npm run android
```

## Project Structure

```
src/
  screens/       # Main app screens
  components/    # Reusable UI components
  navigation/    # Navigation setup
  engine/        # Game logic engines
    finance/     # Financial calculations
    career/      # Career system
    business/    # Business simulation
    events/      # Random events
    assets/      # Asset management
  data/          # Static data and configs
  state/         # Zustand stores
  backend/       # API endpoints
```

## Features

- Turn-based life simulation (1 year = 1 turn)
- Comprehensive financial engine (income, expenses, debt, savings)
- Real stock market integration
- Career progression system
- Business ownership simulation
- Random event system
- Credit score tracking
- Generational wealth transfer

