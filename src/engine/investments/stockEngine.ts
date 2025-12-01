import {PlayerState, RiskLevel, InvestmentPosition, InvestmentTransaction, StockSummary} from '../../types';
import {getStockPrice} from '../../backend/getStockPrice';

const DEFAULT_TICKERS: {ticker: string; name: string; risk: RiskLevel}[] = [
  {ticker: 'AAPL', name: 'Apple Inc.', risk: 'medium'},
  {ticker: 'MSFT', name: 'Microsoft', risk: 'medium'},
  {ticker: 'GOOGL', name: 'Alphabet', risk: 'medium'},
  {ticker: 'TSLA', name: 'Tesla', risk: 'high'},
  {ticker: 'AMZN', name: 'Amazon', risk: 'medium'},
  {ticker: 'NFLX', name: 'Netflix', risk: 'high'},
  {ticker: 'SPY', name: 'S&P 500 ETF', risk: 'low'},
];

const clampReturn = (value: number) => Math.max(-0.05, Math.min(0.12, value));

export async function getDefaultStockUniverse(): Promise<StockSummary[]> {
  const summaries: StockSummary[] = [];
  for (const stock of DEFAULT_TICKERS) {
    try {
      const priceData = await getStockPrice(stock.ticker);
      summaries.push({
        ticker: stock.ticker,
        name: stock.name,
        price: priceData.price,
        risk: stock.risk,
      });
    } catch (error) {
      summaries.push({
        ticker: stock.ticker,
        name: stock.name,
        price: 100,
        risk: stock.risk,
      });
    }
  }
  return summaries;
}

export async function buyStock(gameState: PlayerState, ticker: string, amount: number, riskOverride?: RiskLevel): Promise<PlayerState> {
  if (amount <= 0) {
    return gameState;
  }

  if (gameState.cash < amount) {
    return gameState;
  }

  const priceData = await getStockPrice(ticker);
  const pricePerShare = priceData.price;
  const shares = Math.floor(amount / pricePerShare);
  if (shares <= 0) {
    return gameState;
  }

  const totalCost = shares * pricePerShare;
  const remainingCash = Math.max(0, gameState.cash - totalCost);
  const riskLevel = riskOverride || gameState.stockUniverse.find((stock) => stock.ticker === ticker)?.risk || 'medium';

  const existingPosition = gameState.investmentPositions.find((position) => position.ticker === ticker);
  let updatedPositions: InvestmentPosition[];

  if (existingPosition) {
    const newShares = existingPosition.shares + shares;
    const newCostBasis =
      (existingPosition.averageCostBasisPerShare * existingPosition.shares + totalCost) / newShares;
    const updatedPosition: InvestmentPosition = {
      ...existingPosition,
      shares: newShares,
      averageCostBasisPerShare: newCostBasis,
      currentEstimatedValue: newShares * pricePerShare,
      purchaseHistory: [
        ...existingPosition.purchaseHistory,
        createTransaction('buy', ticker, shares, pricePerShare, totalCost),
      ],
      lastUpdatedYear: gameState.year,
    };
    updatedPositions = gameState.investmentPositions.map((position) =>
      position.ticker === ticker ? updatedPosition : position,
    );
  } else {
    const newPosition: InvestmentPosition = {
      id: `inv-${Date.now()}`,
      ticker,
      name: gameState.stockUniverse.find((stock) => stock.ticker === ticker)?.name || ticker,
      shares,
      averageCostBasisPerShare: pricePerShare,
      currentEstimatedValue: shares * pricePerShare,
      riskLevel,
      purchaseHistory: [createTransaction('buy', ticker, shares, pricePerShare, totalCost)],
      lastUpdatedYear: gameState.year,
    };
    updatedPositions = [...gameState.investmentPositions, newPosition];
  }

  return {
    ...gameState,
    cash: remainingCash,
    investmentPositions: updatedPositions,
    investmentTransactions: [
      ...gameState.investmentTransactions,
      createTransaction('buy', ticker, shares, pricePerShare, totalCost),
    ],
  };
}

export async function sellStock(gameState: PlayerState, ticker: string, sharesToSell: number): Promise<PlayerState> {
  if (sharesToSell <= 0) {
    return gameState;
  }

  const position = gameState.investmentPositions.find((pos) => pos.ticker === ticker);
  if (!position || position.shares < sharesToSell) {
    return gameState;
  }

  const priceData = await getStockPrice(ticker);
  const pricePerShare = priceData.price;
  const proceeds = sharesToSell * pricePerShare;
  const remainingShares = position.shares - sharesToSell;

  let updatedPositions: InvestmentPosition[];

  if (remainingShares === 0) {
    updatedPositions = gameState.investmentPositions.filter((pos) => pos.ticker !== ticker);
  } else {
    updatedPositions = gameState.investmentPositions.map((pos) =>
      pos.ticker === ticker
        ? {
            ...pos,
            shares: remainingShares,
            currentEstimatedValue: remainingShares * pricePerShare,
            purchaseHistory: [
              ...pos.purchaseHistory,
              createTransaction('sell', ticker, sharesToSell, pricePerShare, proceeds),
            ],
            lastUpdatedYear: gameState.year,
          }
        : pos,
    );
  }

  return {
    ...gameState,
    cash: gameState.cash + proceeds,
    investmentPositions: updatedPositions,
    investmentTransactions: [
      ...gameState.investmentTransactions,
      createTransaction('sell', ticker, sharesToSell, pricePerShare, proceeds),
    ],
  };
}

export function updateInvestmentsForYear(gameState: PlayerState): PlayerState {
  const updatedPositions = gameState.investmentPositions.map((position) => {
    const returnRate = simulateYearlyReturn(position.riskLevel);
    const newValue = position.currentEstimatedValue * (1 + returnRate);
    return {
      ...position,
      currentEstimatedValue: newValue,
      lastUpdatedYear: gameState.year,
    };
  });

  return {
    ...gameState,
    investmentPositions: updatedPositions,
  };
}

export function simulateYearlyReturn(risk: RiskLevel): number {
  const mean = risk === 'low' ? 0.04 : risk === 'medium' ? 0.06 : risk === 'high' ? 0.08 : 0.09;
  const stdDev = risk === 'low' ? 0.015 : risk === 'medium' ? 0.025 : risk === 'high' ? 0.035 : 0.04;

  const u1 = Math.random();
  const u2 = Math.random();
  const randStdNormal = Math.sqrt(-2.0 * Math.log(u1)) * Math.sin(2.0 * Math.PI * u2);
  const simulated = mean + stdDev * randStdNormal;

  return clampReturn(simulated);
}

function createTransaction(
  type: 'buy' | 'sell',
  ticker: string,
  shares: number,
  pricePerShare: number,
  totalAmount: number,
): InvestmentTransaction {
  return {
    id: `txn-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    type,
    ticker,
    shares,
    pricePerShare,
    totalAmount,
    dateOrYear: new Date().getFullYear(),
  };
}

/**
 * Example:
 * const updatedState = updateInvestmentsForYear(playerState);
 * const invested = await buyStock(playerState, 'AAPL', 1000);
 */
