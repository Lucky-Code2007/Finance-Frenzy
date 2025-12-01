import { InvestmentHolding } from '../types';

export interface InvestmentReturnResult {
  holdings: InvestmentHolding[];
  totalGain: number;
}

export function simulateInvestmentReturns(
  holdings: InvestmentHolding[],
  randomness: number = 0.5
): InvestmentReturnResult {
  let totalGain = 0;
  const updated = holdings.map((holding) => {
    const noise = (Math.random() - 0.5) * holding.volatility * randomness;
    const rate = holding.expectedReturnRate + noise;
    const gain = holding.amount * (rate / 100);
    totalGain += gain;
    return { ...holding, amount: Number((holding.amount + gain).toFixed(2)) };
  });
  return { holdings: updated, totalGain: Number(totalGain.toFixed(2)) };
}
