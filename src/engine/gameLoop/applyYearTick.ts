import { applyBudget } from '../finance/budgeting';
import { applyAnnualInterest } from '../finance/accounts';
import { simulateInvestmentReturns } from '../finance/investments';
import { accrueLoanInterest, applyLoanPayment } from '../finance/loans';
import { computeTaxes } from '../finance/taxes';
import { applyBusinessPortfolio } from '../business/business';
import { computeExpenses } from '../expenses/computeExpenses';
import { computeInsurancePremiums } from '../insurance/applyInsurancePremiums';
import { PlayerState } from '../types';

export function applyYearTick(state: PlayerState): PlayerState {
  let working = { ...state };
  const totalIncome = working.incomeSources.reduce((sum, i) => sum + i.amount, 0);
  const budget = applyBudget(totalIncome, working.budget);
  const expenseTotal = working.expenses.reduce((sum, e) => sum + e.amount, 0);

  // Income in
  working.money += totalIncome;

  // Base living expenses
  const expenseResult = computeExpenses(working as any);
  working.money -= expenseResult.total;

  // Insurance
  const insurance = computeInsurancePremiums(working as any);
  working.money -= insurance.total;

  // Budget-driven transfers
  working.money -= budget.savings;
  working.money -= budget.investments;

  // Account interest
  working.savingsAccounts = applyAnnualInterest(working.savingsAccounts, working.age);

  // Investments growth
  const investmentResult = simulateInvestmentReturns(working.investments);
  working.investments = investmentResult.holdings;

  // Business portfolio
  const bizResult = applyBusinessPortfolio(working);
  working = bizResult.state;
  working.money += bizResult.totalProfit;

  // Expenses out
  working.money -= expenseTotal;

  // Loans
  const loanInterest = accrueLoanInterest(working.debts);
  working.debts = loanInterest.loans;
  const loanPaymentBudget = budget.debtPayments + budget.needs * 0.05; // small buffer
  const loanPaymentResult = applyLoanPayment(working.debts, loanPaymentBudget);
  working.debts = loanPaymentResult.loans;
  working.money -= loanPaymentBudget - loanPaymentResult.leftover;

  // Taxes
  const taxable = Math.max(0, totalIncome + bizResult.totalProfit - expenseTotal);
  const taxes = computeTaxes(taxable);
  working.money -= taxes.tax;

  // Health & happiness drift
  working.happiness = clamp(working.happiness + Math.sign(totalIncome - expenseTotal), 0, 100);
  working.health = clamp(working.health - (expenseTotal > totalIncome ? 1 : 0), 0, 100);

  // Net worth recompute
  const invested = working.investments.reduce((sum, i) => sum + i.amount, 0);
  const savings = working.savingsAccounts.reduce((sum, a) => sum + a.balance, 0);
  const debtOutstanding = working.debts.reduce((sum, d) => sum + d.remainingPrincipal + d.accruedInterest, 0);
  working.netWorth = working.money + invested + savings - debtOutstanding;

  return working;
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}
