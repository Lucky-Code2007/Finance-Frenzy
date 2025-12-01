import { Business, PlayerState } from '../types';

export function simulateBusinessYear(biz: Business): { business: Business; profit: number } {
  const growthNoise = (Math.random() - 0.5) * biz.riskFactor;
  const revenue = biz.revenuePerYear * (1 + biz.growthRate + growthNoise);
  const variableCosts = revenue * biz.variableCostRate;
  const profit = revenue - biz.fixedCostsPerYear - variableCosts;
  const newCash = biz.cashBalance + profit;
  return {
    business: { ...biz, cashBalance: Number(newCash.toFixed(2)), revenuePerYear: revenue },
    profit: Number(profit.toFixed(2)),
  };
}

export function applyBusinessPortfolio(state: PlayerState): { state: PlayerState; totalProfit: number } {
  let totalProfit = 0;
  const businesses = state.businesses.map((biz) => {
    const { business, profit } = simulateBusinessYear(biz);
    totalProfit += profit;
    return business;
  });
  return { state: { ...state, businesses }, totalProfit: Number(totalProfit.toFixed(2)) };
}
