import { BudgetPlan } from '../types';

export const defaultBudgetPlan: BudgetPlan = {
  needs: 50,
  wants: 20,
  investments: 15,
  savings: 10,
  debtPayments: 5,
};

export function normalizeBudget(plan: BudgetPlan = defaultBudgetPlan): BudgetPlan {
  const total =
    plan.needs +
    plan.wants +
    plan.investments +
    plan.savings +
    plan.debtPayments;
  if (total === 100) return plan;
  const factor = total === 0 ? 0 : 100 / total;
  return {
    needs: Math.round(plan.needs * factor),
    wants: Math.round(plan.wants * factor),
    investments: Math.round(plan.investments * factor),
    savings: Math.round(plan.savings * factor),
    debtPayments: Math.round(plan.debtPayments * factor),
  };
}

export interface BudgetAllocation {
  needs: number;
  wants: number;
  investments: number;
  savings: number;
  debtPayments: number;
  overflow?: number;
}

export function applyBudget(totalIncome: number, plan?: BudgetPlan): BudgetAllocation {
  const normalized = normalizeBudget(plan || defaultBudgetPlan);
  const toAmount = (pct: number) => (totalIncome * pct) / 100;
  return {
    needs: toAmount(normalized.needs),
    wants: toAmount(normalized.wants),
    investments: toAmount(normalized.investments),
    savings: toAmount(normalized.savings),
    debtPayments: toAmount(normalized.debtPayments),
  };
}

export function validateBudget(plan: BudgetPlan): { valid: boolean; issues: string[] } {
  const normalized = normalizeBudget(plan);
  const issues: string[] = [];
  const total =
    normalized.needs +
    normalized.wants +
    normalized.investments +
    normalized.savings +
    normalized.debtPayments;
  if (total !== 100) issues.push('Budget must total 100%');
  if (normalized.debtPayments === 0)
    issues.push('No allocation to debt payments can lead to defaults');
  if (normalized.savings < 5) issues.push('Consider saving at least 5%');
  return { valid: issues.length === 0, issues };
}
