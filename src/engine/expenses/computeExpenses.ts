import {PlayerState, Expense, BudgetPlan} from '../../types';
import {baseInflationRate, applyInflation} from '../economy/inflation';

const RENT_FACTOR = 0.04;
const GROCERY_FACTOR = 0.03;
const UTILITIES_FACTOR = 0.025;

export interface ExpenseBreakdown {
  total: number;
  monthly: number;
  items: Expense[];
  categories: Record<string, number>;
}

const defaultBudget: BudgetPlan = {
  housing: 30,
  food: 15,
  transport: 12,
  insurance: 12,
  entertainment: 8,
  savings: 10,
  investments: 8,
  debtPayments: 5,
};

const BASE_EXPENSES = {
  rent: 1200,
  groceries: 400,
  utilities: 180,
  transport: 260,
  phone: 70,
  subscriptions: 45,
  misc: 150,
};

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

export function ensureBudget(budget?: BudgetPlan | null): BudgetPlan {
  if (!budget) return defaultBudget;
  const total =
    budget.housing +
    budget.food +
    budget.transport +
    budget.insurance +
    budget.entertainment +
    budget.savings +
    budget.investments +
    budget.debtPayments +
    (budget.misc || 0);
  if (total === 100) return budget;
  const factor = 100 / total;
  return {
    housing: Math.round(budget.housing * factor),
    food: Math.round(budget.food * factor),
    transport: Math.round(budget.transport * factor),
    insurance: Math.round(budget.insurance * factor),
    entertainment: Math.round(budget.entertainment * factor),
    savings: Math.round(budget.savings * factor),
    investments: Math.round(budget.investments * factor),
    debtPayments: Math.round(budget.debtPayments * factor),
    misc: Math.round((budget.misc || 0) * factor),
  };
}

export function computeExpenses(state: PlayerState): ExpenseBreakdown {
  const age = state.age;
  const inflation = baseInflationRate();
  const rent = applyInflation(BASE_EXPENSES.rent, RENT_FACTOR);
  const groceries = applyInflation(BASE_EXPENSES.groceries, GROCERY_FACTOR);
  const utilities = applyInflation(BASE_EXPENSES.utilities, UTILITIES_FACTOR);

  const carInsuranceAdjust = age < 25 ? 1.35 : age > 60 ? 1.15 : 1;
  const transport = applyInflation(BASE_EXPENSES.transport, 0.02) * carInsuranceAdjust;

  const healthInflation = age > 35 ? 0.05 : 0.02;
  const medical = applyInflation(120, healthInflation);

  const phone = applyInflation(BASE_EXPENSES.phone, 0.015);
  const subscriptions = applyInflation(BASE_EXPENSES.subscriptions, inflation);
  const misc = applyInflation(BASE_EXPENSES.misc, inflation);

  const items: Expense[] = [
    {id: 'housing', category: 'housing', amount: rent, recurring: true, frequency: 'monthly', name: 'Rent/Mortgage'},
    {id: 'utilities', category: 'utilities', amount: utilities, recurring: true, frequency: 'monthly', name: 'Utilities'},
    {id: 'groceries', category: 'food', amount: groceries, recurring: true, frequency: 'monthly', name: 'Groceries'},
    {id: 'transport', category: 'transport', amount: transport, recurring: true, frequency: 'monthly', name: 'Transportation'},
    {id: 'medical', category: 'medical', amount: medical, recurring: true, frequency: 'monthly', name: 'Medical'},
    {id: 'phone', category: 'phone', amount: phone, recurring: true, frequency: 'monthly', name: 'Phone'},
    {id: 'subscriptions', category: 'entertainment', amount: subscriptions, recurring: true, frequency: 'monthly', name: 'Subscriptions'},
    {id: 'misc', category: 'misc', amount: misc, recurring: true, frequency: 'monthly', name: 'Miscellaneous'},
  ];

  const totalMonthly = items.reduce((sum, item) => sum + item.amount, 0);
  const totalAnnual = totalMonthly * 12;
  const categories: Record<string, number> = {};
  items.forEach((item) => {
    categories[item.category] = (categories[item.category] || 0) + item.amount * 12;
  });

  // ensure budget percentages available
  state.budgetPlan = ensureBudget(state.budgetPlan);

  return {
    total: Number(totalAnnual.toFixed(2)),
    monthly: Number(totalMonthly.toFixed(2)),
    items,
    categories,
  };
}
