// Backend endpoint for fetching stock prices using yfinance
// This is a placeholder that can be replaced with an actual serverless function
// For now, it simulates stock prices

export interface StockPriceResponse {
  ticker: string;
  price: number;
  change: number;
  changePercent: number;
  timestamp: number;
}

// Simulated stock prices (in production, this would call yfinance API)
const SIMULATED_PRICES: {[ticker: string]: number} = {
  AAPL: 175.50,
  GOOGL: 140.25,
  MSFT: 380.00,
  AMZN: 145.30,
  TSLA: 250.75,
  SPY: 450.00,
  VTI: 240.50,
  QQQ: 380.25,
};

export async function getStockPrice(ticker: string): Promise<StockPriceResponse> {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 300));

  const basePrice = SIMULATED_PRICES[ticker.toUpperCase()] || 100;
  
  // Add some volatility (±5%)
  const volatility = (Math.random() - 0.5) * 0.1;
  const price = basePrice * (1 + volatility);
  const change = (Math.random() - 0.5) * 10;
  const changePercent = (change / basePrice) * 100;

  return {
    ticker: ticker.toUpperCase(),
    price: Math.round(price * 100) / 100,
    change: Math.round(change * 100) / 100,
    changePercent: Math.round(changePercent * 100) / 100,
    timestamp: Date.now(),
  };
}

// Example: Serverless function implementation (for Supabase Edge Functions or Vercel)
/*
import yfinance from 'yfinance';

export async function getStockPrice(ticker: string): Promise<StockPriceResponse> {
  try {
    const stock = await yfinance.getQuote(ticker);
    
    return {
      ticker: ticker.toUpperCase(),
      price: stock.regularMarketPrice,
      change: stock.regularMarketChange,
      changePercent: stock.regularMarketChangePercent,
      timestamp: Date.now(),
    };
  } catch (error) {
    console.error('Error fetching stock price:', error);
    throw new Error(`Failed to fetch price for ${ticker}`);
  }
}
*/

