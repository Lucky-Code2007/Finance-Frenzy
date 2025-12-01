export type LifeStage = 'child' | 'teen' | 'young_adult' | 'adult' | 'senior';

export type EducationLevel =
  | 'none'
  | 'high_school'
  | 'some_college'
  | 'bachelors'
  | 'masters'
  | 'trade_school';

export interface IncomeSource {
  id: string;
  label: string;
  amount: number;
  type: 'salary' | 'bonus' | 'side_hustle' | 'business' | 'rental' | 'dividend' | 'other';
}

export interface Expense {
  id: string;
  label: string;
  amount: number;
  category?: string;
}

export interface BudgetPlan {
  needs: number;
  wants: number;
  investments: number;
  savings: number;
  debtPayments: number;
}

export interface BankAccount {
  id: string;
  type: 'basic_savings' | 'high_yield' | 'cd';
  balance: number;
  apy: number;
  lockedUntilYear?: number;
}

export interface InvestmentHolding {
  id: string;
  name: string;
  type: 'savings' | 'bond' | 'index' | 'stock' | 'crypto' | 'real_estate_fund';
  amount: number;
  expectedReturnRate: number;
  volatility: number;
}

export interface Loan {
  id: string;
  type: 'student' | 'auto' | 'personal' | 'mortgage' | 'business';
  principal: number;
  apr: number;
  remainingPrincipal: number;
  accruedInterest: number;
  minimumPayment: number;
  termYears: number;
  startYear: number;
}

export interface CreditProfile {
  score: number;
  paymentHistory: number;
  utilization: number;
  lengthOfHistory: number;
  newCreditEvents: number;
  creditMix: number;
}

export interface StudentLoan {
  id: string;
  principal: number;
  apr: number;
  accruedInterest: number;
  inSchool: boolean;
  minimumPayment: number;
}

export interface Car {
  id: string;
  name: string;
  price: number;
  maintenanceCostPerYear: number;
  breakdownRisk: number;
  age: number;
  resaleValue: number;
  financed: boolean;
  loanId?: string;
}

export interface Property {
  id: string;
  name: string;
  type: 'apartment' | 'house' | 'rental_property' | 'condo' | 'commercial';
  purchasePrice: number;
  downPaymentRequired: number;
  mortgageId?: string;
  maintenancePerYear: number;
  appreciationRate: number;
  rentalIncomePerYear?: number;
}

export interface Business {
  id: string;
  name: string;
  industry: string;
  startupCost: number;
  fixedCostsPerYear: number;
  variableCostRate: number;
  revenuePerYear: number;
  employees: number;
  growthRate: number;
  riskFactor: number;
  cashBalance: number;
  loanId?: string;
}

export interface Career {
  id: string;
  title: string;
  payType: 'salary' | 'hourly' | 'per_job';
  basePay: number;
  maxPay: number;
  promotionRate: number;
  layoffRisk: number;
  requiredEducation: EducationLevel | 'none';
  requiredSkills: { [skillName: string]: number };
}

export interface Skills {
  programming: number;
  business: number;
  medical: number;
  trade: number;
  customerService: number;
  financialLiteracy: number;
}

export interface FamilyState {
  relationship?: 'single' | 'dating' | 'married';
  kids: number;
}

export interface CareerProgress {
  careerId: string;
  title: string;
  pay: number;
  yearsInRole: number;
}

export interface PlayerState {
  age: number;
  lifeStage: LifeStage;
  money: number;
  netWorth: number;
  incomeSources: IncomeSource[];
  expenses: Expense[];
  savingsAccounts: BankAccount[];
  investments: InvestmentHolding[];
  debts: Loan[];
  creditScore: number;
  educationLevel: EducationLevel | 'none';
  career?: CareerProgress;
  skills: Skills;
  cars: Car[];
  houses: Property[];
  businesses: Business[];
  family: FamilyState;
  financialLiteracyScore: number;
  happiness: number;
  health: number;
  budget?: BudgetPlan;
  year?: number;
}

export interface ChoiceOptionEffect {
  moneyDelta?: number;
  debtDelta?: { [debtId: string]: number };
  creditScoreDelta?: number;
  happinessDelta?: number;
  healthDelta?: number;
  skillsDelta?: { [skillName: string]: number };
  investmentsDelta?: any;
  flags?: string[];
}

export interface ChoiceOption {
  id: string;
  label: string;
  description?: string;
  effect: ChoiceOptionEffect;
}

export interface YearChoice {
  id: string;
  title: string;
  description: string;
  category:
    | 'education'
    | 'career'
    | 'finance'
    | 'investment'
    | 'business'
    | 'life'
    | 'housing'
    | 'transport';
  options: ChoiceOption[];
}
