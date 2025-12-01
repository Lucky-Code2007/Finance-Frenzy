import {Business, IncomeSource} from '../../types';

export const BUSINESS_TEMPLATES = [
  {
    id: 'restaurant',
    name: 'Restaurant',
    industry: 'Food & Beverage',
    startupCost: 50000,
    baseRevenue: 120000,
    baseExpenses: 80000,
    riskFactor: 0.15,
    growthRate: 0.10,
  },
  {
    id: 'tech_startup',
    name: 'Tech Startup',
    industry: 'Technology',
    startupCost: 100000,
    baseRevenue: 80000,
    baseExpenses: 60000,
    riskFactor: 0.25,
    growthRate: 0.20,
  },
  {
    id: 'retail_shop',
    name: 'Retail Shop',
    industry: 'Retail',
    startupCost: 30000,
    baseRevenue: 100000,
    baseExpenses: 70000,
    riskFactor: 0.12,
    growthRate: 0.08,
  },
  {
    id: 'consulting',
    name: 'Consulting Firm',
    industry: 'Professional Services',
    startupCost: 20000,
    baseRevenue: 150000,
    baseExpenses: 50000,
    riskFactor: 0.10,
    growthRate: 0.12,
  },
  {
    id: 'gym',
    name: 'Gym/Fitness Center',
    industry: 'Health & Fitness',
    startupCost: 75000,
    baseRevenue: 180000,
    baseExpenses: 120000,
    riskFactor: 0.18,
    growthRate: 0.15,
  },
];

export function createBusiness(templateId: string, name?: string): Business {
  const template = BUSINESS_TEMPLATES.find((t) => t.id === templateId);
  if (!template) {
    throw new Error(`Business template ${templateId} not found`);
  }

  return {
    id: `business-${Date.now()}`,
    name: name || template.name,
    industry: template.industry,
    startupCost: template.startupCost,
    revenuePerTurn: template.baseRevenue,
    expensesPerTurn: template.baseExpenses,
    employees: 0,
    riskFactor: template.riskFactor,
    growthRate: template.growthRate,
    marketingSpend: 0,
  };
}

export function processBusinessTurn(business: Business): {
  revenue: number;
  expenses: number;
  profit: number;
  updatedBusiness: Business;
} {
  // Calculate revenue with growth and volatility
  const growthFactor = 1 + business.growthRate;
  const volatility = (Math.random() - 0.5) * 0.2; // ±10% volatility
  const revenue = business.revenuePerTurn * growthFactor * (1 + volatility);
  
  // Calculate expenses (base + employees + marketing)
  const employeeCost = business.employees * 50000; // $50k per employee per year
  const totalExpenses = business.expensesPerTurn + employeeCost + business.marketingSpend;
  
  // Apply risk factor (chance of bad year)
  const isBadYear = Math.random() < business.riskFactor;
  const finalRevenue = isBadYear ? revenue * 0.7 : revenue;
  
  const profit = finalRevenue - totalExpenses;
  
  // Update business growth
  const newRevenuePerTurn = business.revenuePerTurn * (1 + business.growthRate * 0.1);
  
  const updatedBusiness: Business = {
    ...business,
    revenuePerTurn: Math.max(0, newRevenuePerTurn),
  };
  
  return {
    revenue: finalRevenue,
    expenses: totalExpenses,
    profit,
    updatedBusiness,
  };
}

export function createIncomeFromBusiness(business: Business): IncomeSource {
  const {profit} = processBusinessTurn(business);
  
  return {
    id: `business-${business.id}`,
    type: 'business',
    amountPerTurn: Math.max(0, profit),
    volatility: business.riskFactor,
    name: business.name,
  };
}

export function canAffordBusiness(templateId: string, cash: number): boolean {
  const template = BUSINESS_TEMPLATES.find((t) => t.id === templateId);
  if (!template) return false;
  return cash >= template.startupCost;
}

export function checkBankruptcy(business: Business, consecutiveLosses: number): boolean {
  // Business goes bankrupt after 3 consecutive years of losses
  return consecutiveLosses >= 3;
}

