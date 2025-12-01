// Core Game Types

export interface IncomeSource {
  id: string;
  type: 'salary' | 'hourly' | 'gig' | 'business' | 'rental' | 'dividend';
  amountPerTurn: number;
  volatility?: number; // random small fluctuations (0-1)
  name?: string;
  ticker?: string; // for dividends
}

export interface Expense {
  id: string;
  category: string;
  amount: number;
  recurring: boolean;
  frequency: 'monthly' | 'annual';
  name: string;
}

export interface BudgetPlan {
  housing: number;
  food: number;
  transport: number;
  insurance: number;
  entertainment: number;
  savings: number;
  investments: number;
  debtPayments: number;
  misc?: number;
}

export interface InsuranceSelection {
  healthPlanId?: string;
  autoPlanId?: string;
  homePlanId?: string;
  lifePlanId?: string;
}

export interface Debt {
  id: string;
  type: 'credit_card' | 'car_loan' | 'student_loan' | 'mortgage' | 'personal_loan';
  principal: number;
  apr: number; // Annual Percentage Rate
  minimumPayment: number;
  remainingPayments?: number;
  name: string;
}

export type RiskLevel = 'low' | 'medium' | 'high' | 'bullish';

export interface InvestmentTransaction {
  id: string;
  type: 'buy' | 'sell';
  ticker: string;
  shares: number;
  pricePerShare: number;
  totalAmount: number;
  dateOrYear: number;
}

export interface InvestmentPosition {
  id: string;
  ticker: string;
  name: string;
  shares: number;
  averageCostBasisPerShare: number;
  currentEstimatedValue: number;
  riskLevel: RiskLevel;
  purchaseHistory: InvestmentTransaction[];
  lastUpdatedYear: number;
}

export interface Investment {
  id: string;
  ticker?: string;
  type: 'stock' | 'bond' | 'index' | 'crypto' | 'real_estate';
  amountInvested: number;
  currentValue: number;
  expectedReturnRate: number;
  volatility: number;
  shares?: number;
  purchasePrice?: number;
}

export interface StockSummary {
  ticker: string;
  name: string;
  price: number;
  risk: RiskLevel;
}

export interface GameEvent {
  id: string;
  title: string;
  description: string;
  categories: string[];
  probability: number; // 0-1
  effect: {
    money?: number;
    health?: number;
    happiness?: number;
    creditScore?: number;
  };
  conditions?: string[];
  ageRange?: {
    min?: number;
    max?: number;
  };
}

export type LifeEventCategory =
  | 'career'
  | 'finance'
  | 'health'
  | 'relationships'
  | 'lifestyle'
  | 'random';

export interface LifeEventEffect {
  type: 'money' | 'health' | 'career' | 'relationship' | 'flag' | 'investment' | 'happiness';
  amount?: number;
  setFlagTrue?: string;
  setFlagFalse?: string;
  relationshipChange?: {
    relationshipId?: string;
    relationshipType?: RelationshipType;
    closenessDelta?: number;
    happinessDelta?: number;
  };
  investmentAction?: {
    action: 'buy' | 'offer';
    ticker: string;
    amount: number;
    risk?: RiskLevel;
    label?: string;
  };
  notes?: string;
}

export interface LifeEventChoice {
  id: string;
  label: string;
  description?: string;
  effects: LifeEventEffect[];
}

export interface LifeDecisionEvent {
  id: string;
  category: LifeEventCategory;
  minAge?: number;
  maxAge?: number;
  requiredFlags?: string[];
  excludedFlags?: string[];
  probabilityPerYear?: number;
  requiresRelationshipType?: RelationshipType;
  description: string;
  choices: LifeEventChoice[];
  oncePerLifetime?: boolean;
}

export interface PendingLifeDecision {
  instanceId: string;
  surfacedAt: number;
  event: LifeDecisionEvent;
}

export interface Career {
  id: string;
  title: string;
  payType: 'salary' | 'hourly' | 'per_job';
  basePay: number;
  maxPay: number;
  promotionRate: number; // 0-1
  layoffRisk: number; // 0-1
  requiredSkills: string[];
  educationLevel?: 'none' | 'high_school' | 'associates' | 'bachelors' | 'masters' | 'phd';
}

export interface Business {
  id: string;
  name: string;
  industry: string;
  startupCost: number;
  revenuePerTurn: number;
  expensesPerTurn: number;
  employees: number;
  riskFactor: number; // 0-1
  growthRate: number; // 0-1
  marketingSpend: number;
}

export interface PlayerState {
  age: number;
  cash: number;
  netWorth: number;
  health: number; // 0-100
  happiness: number; // 0-100
  creditScore: number; // 300-850
  incomeSources: IncomeSource[];
  expenses: Expense[];
  debts: Debt[];
  investments: Investment[];
  career?: Career;
  businesses: Business[];
  lifeEvents: LifeEvent[];
  investmentPositions: InvestmentPosition[];
  investmentTransactions: InvestmentTransaction[];
  stockUniverse: StockSummary[];
  relationships: Relationship[];
  relationshipLog: LifeEvent[];
  currentPartnerId?: string;
  currentSpouseId?: string;
  flags: Record<string, boolean>;
  pendingLifeDecisions: PendingLifeDecision[];
  year: number;
  budgetPlan?: BudgetPlan | null;
  insuranceSelections?: InsuranceSelection;
}

export interface LifeEvent {
  id: string;
  eventId: string;
  title: string;
  description: string;
  age: number;
  timestamp: number;
  categories: string[];
  choiceId?: string;
  choiceLabel?: string;
  relatedRelationshipId?: string;
  effects: {
    money?: number;
    health?: number;
    happiness?: number;
    creditScore?: number;
  };
}

export interface SavingsAccount {
  id: string;
  type: 'basic' | 'high_yield' | 'cd';
  balance: number;
  apy: number; // Annual Percentage Yield
}

export type RelationshipType = 'parent' | 'sibling' | 'friend' | 'romantic' | 'spouse' | 'child' | 'coworker';

export interface Relationship {
  id: string;
  name: string;
  type: RelationshipType;
  closeness: number; // 0-100
  happinessImpact: number;
  isLivingTogether?: boolean;
  isMarriedToPlayer?: boolean;
  yearsKnown: number;
  flags?: string[];
  personalityTraits?: string[];
  compatibility?: number;
}

export type RelationshipActionType = 'spend_time' | 'gift' | 'breakup' | 'move_in' | 'propose' | 'serious_talk';

export interface RelationshipsViewModel {
  id: string;
  name: string;
  type: RelationshipType;
  closeness: number;
  closenessLabel: string;
  yearsKnown: number;
  flags?: string[];
  personalityTraits?: string[];
  isPartner: boolean;
  isSpouse: boolean;
}
