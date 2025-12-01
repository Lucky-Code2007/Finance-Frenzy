import {PlayerState, IncomeSource, Expense, Debt, Investment} from '../../types';
import {computeExpenses} from '../expenses/computeExpenses';
import {computeInsurancePremiums} from '../insurance/applyInsurancePremiums';

export function calculateNetWorth(state: PlayerState): number {
  const cash = state.cash;
  const investmentValue = state.investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const debtTotal = state.debts.reduce((sum, debt) => sum + debt.principal, 0);
  
  // For simplicity, we'll subtract debt from net worth
  // In a more complex system, you might want to track assets separately
  return cash + investmentValue - debtTotal;
}

export function calculateTotalIncome(state: PlayerState): number {
  return state.incomeSources.reduce((sum, income) => {
    let amount = income.amountPerTurn;
    
    // Apply volatility if present
    if (income.volatility) {
      const variation = (Math.random() - 0.5) * 2 * income.volatility;
      amount = amount * (1 + variation);
    }
    
    return sum + amount;
  }, 0);
}

export function calculateTotalExpenses(state: PlayerState): number {
  const dynamic = computeExpenses(state as any);
  const insurance = computeInsurancePremiums(state as any);
  return dynamic.total + insurance.total;
}

export function calculateDebtPayments(state: PlayerState): number {
  return state.debts.reduce((sum, debt) => {
    // Calculate minimum payment or full payment if principal is less
    const payment = Math.min(debt.minimumPayment, debt.principal);
    return sum + payment;
  }, 0);
}

export function processDebts(state: PlayerState): {debts: Debt[]; totalInterest: number} {
  let totalInterest = 0;
  
  const updatedDebts = state.debts.map((debt) => {
    // Calculate monthly interest (APR / 12)
    const monthlyInterest = (debt.apr / 100) / 12;
    const interest = debt.principal * monthlyInterest;
    totalInterest += interest;
    
    // Apply minimum payment
    const payment = Math.min(debt.minimumPayment, debt.principal + interest);
    const newPrincipal = Math.max(0, debt.principal + interest - payment);
    
    return {
      ...debt,
      principal: newPrincipal,
    };
  }).filter((debt) => debt.principal > 0); // Remove paid-off debts
  
  return {debts: updatedDebts, totalInterest};
}

export function processInvestments(state: PlayerState): Investment[] {
  return state.investments.map((investment) => {
    // Calculate return based on expected return rate and volatility
    const baseReturn = investment.expectedReturnRate / 100;
    const volatility = investment.volatility || 0.1;
    const randomVariation = (Math.random() - 0.5) * 2 * volatility;
    const actualReturn = baseReturn + randomVariation;
    
    const newValue = investment.currentValue * (1 + actualReturn);
    
    return {
      ...investment,
      currentValue: Math.max(0, newValue),
    };
  });
}

export function processTurn(state: PlayerState): {
  cash: number;
  investments: Investment[];
  debts: Debt[];
} {
  // Calculate income
  const totalIncome = calculateTotalIncome(state);
  
  // Calculate expenses
  const totalExpenses = calculateTotalExpenses(state);
  
  // Process debts (interest and payments)
  const {debts: updatedDebts, totalInterest} = processDebts(state);
  const debtPayments = calculateDebtPayments({...state, debts: updatedDebts});
  
  // Process investments
  const updatedInvestments = processInvestments(state);
  
  // Calculate net cash flow
  const netCashFlow = totalIncome - totalExpenses - debtPayments;
  
  // Update cash
  const newCash = Math.max(0, state.cash + netCashFlow);
  
  return {
    cash: newCash,
    investments: updatedInvestments,
    debts: updatedDebts,
  };
}

export function calculateCreditScore(state: PlayerState): number {
  let score = state.creditScore;
  
  // Payment history (simplified)
  const totalDebt = state.debts.reduce((sum, debt) => sum + debt.principal, 0);
  const totalIncome = calculateTotalIncome(state);
  
  // Credit utilization (debt to income ratio)
  if (totalIncome > 0) {
    const utilization = totalDebt / totalIncome;
    if (utilization > 0.3) {
      score -= 10; // High utilization hurts score
    } else if (utilization < 0.1) {
      score += 5; // Low utilization helps
    }
  }
  
  // Payment history (if debts are being paid)
  const hasDebts = state.debts.length > 0;
  if (hasDebts) {
    // Simplified: if making payments, score improves slightly
    score += 2;
  }
  
  return Math.max(300, Math.min(850, score));
}
