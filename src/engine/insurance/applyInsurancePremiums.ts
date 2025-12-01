import plans from '../../data/insurancePlans.json';
import {PlayerState} from '../../types';

export interface InsuranceCosts {
  total: number;
  monthly: number;
  breakdown: Record<string, number>;
}

export function computeInsurancePremiums(state: PlayerState): InsuranceCosts {
  const age = state.age;
  const selections = state.insuranceSelections || {};
  const breakdown: Record<string, number> = {};

  if (selections.healthPlanId) {
    const plan = (plans as any).health_plans.find((p: any) => p.id === selections.healthPlanId);
    if (plan) {
      const factor = plan.ageIncreaseFactor || 0.04;
      const premium = plan.monthlyPremium * Math.pow(1 + factor, Math.max(age - 18, 0));
      breakdown.health = premium * 12;
    }
  }

  if (selections.autoPlanId && state.expenses.some((e) => e.category === 'transport')) {
    const plan = (plans as any).auto_plans.find((p: any) => p.id === selections.autoPlanId);
    if (plan) {
      let monthly = plan.monthlyPremiumAdult;
      if (age < 25) monthly = plan.monthlyPremiumYoung;
      if (age > 60) monthly = plan.monthlyPremiumSenior;
      breakdown.auto = monthly * 12;
    }
  }

  if (selections.homePlanId) {
    const plan = (plans as any).home_plans.find((p: any) => p.id === selections.homePlanId);
    if (plan) {
      const factor = plan.ageIncreaseFactor || 0.01;
      const premium = plan.monthlyPremium * Math.pow(1 + factor, Math.max(age - 18, 0));
      breakdown.home = premium * 12;
    }
  }

  if (selections.lifePlanId) {
    const plan = (plans as any).life_plans.find((p: any) => p.id === selections.lifePlanId);
    if (plan) {
      let monthly = plan.monthlyPremiumAdult;
      if (age < 30) monthly = plan.monthlyPremiumYoung;
      if (age > 55) monthly = plan.monthlyPremiumSenior;
      breakdown.life = monthly * 12;
    }
  }

  const totalAnnual = Object.values(breakdown).reduce((a, b) => a + b, 0);
  return {total: Number(totalAnnual.toFixed(2)), monthly: Number((totalAnnual / 12).toFixed(2)), breakdown};
}
