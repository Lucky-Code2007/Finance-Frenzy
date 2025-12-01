# Finance Frenzy - Setup Guide

## Prerequisites

- Node.js >= 18
- React Native development environment set up
  - For iOS: Xcode and CocoaPods
  - For Android: Android Studio and Android SDK

## Installation

1. Install dependencies:
```bash
npm install
```

2. For iOS, install CocoaPods:
```bash
cd ios && pod install && cd ..
```

## Running the App

### iOS
```bash
npm run ios
```

### Android
```bash
npm run android
```

## Project Structure

```
src/
  screens/          # Main app screens (Life, Financials, Career, etc.)
  components/       # Reusable UI components (EventCard, Header, etc.)
  navigation/       # React Navigation setup
  engine/           # Game logic engines
    finance/        # Financial calculations
    career/         # Career system
    business/       # Business simulation
    events/         # Random event system
  data/             # Static data (events.json, educational content)
  state/            # Zustand stores
  backend/          # API endpoints (stock prices)
  types/            # TypeScript type definitions
```

## Key Features

- **Turn-based gameplay**: Age up 1 year per turn
- **Financial engine**: Income, expenses, debt, savings, credit score
- **Career system**: Apply for jobs, get promotions, risk layoffs
- **Business ownership**: Start and manage businesses
- **Stock market**: Invest in stocks, index funds, and bonds
- **Random events**: Life events that affect finances and stats
- **Educational tooltips**: Learn financial concepts as you play
- **Local persistence**: Game state saved with AsyncStorage

## Next Steps

1. **Real Stock Data**: Replace the simulated stock prices in `src/backend/getStockPrice.ts` with actual yfinance API calls
2. **More Events**: Add more events to `src/data/events.json`
3. **More Careers**: Add more career options in `src/engine/career/careerEngine.ts`
4. **More Business Types**: Add more business templates in `src/engine/business/businessEngine.ts`
5. **Real Estate**: Implement real estate investment system
6. **Generational Wealth**: Add family/children system for generational wealth transfer

## Notes

- The stock price API currently uses simulated data. To use real data, set up a serverless function (Vercel, Supabase Edge Functions, etc.) that calls yfinance.
- Game state is saved locally. To add cloud sync, integrate with Supabase or Firebase.
- Educational content can be expanded in `src/data/educationalContent.ts`.

