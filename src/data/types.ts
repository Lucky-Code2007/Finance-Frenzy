export type OrganizationType = 'school' | 'workplace' | 'community';

export interface GroupMetrics {
  totalUsers: number;
  avgCompletion: number; // percentage 0-100
  avgNetWorth: number;
  avgFinancialScore: number;
  distribution: {
    beginner: number;
    intermediate: number;
    advanced: number;
  };
}

export interface Group {
  id: string;
  name: string;
  organizationType: OrganizationType;
  createdAt: number;
  organizer: string;
  members: string[];
  metrics: GroupMetrics;
  description?: string;
}

export interface UserProgress {
  userId: string;
  name: string;
  age: number;
  netWorth: number;
  completionRate: number;
  financialLiteracyScore: number;
  skillBreakdown: {
    budgeting: number;
    saving: number;
    investing: number;
    debtManagement: number;
  };
  netWorthHistory?: number[];
  joinedAt?: number;
  recentActivity?: string[];
}
