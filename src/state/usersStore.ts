import {create} from 'zustand';
import {UserProgress} from '../data/types';

const sampleUsers: UserProgress[] = [
  {
    userId: 'user-1',
    name: 'John Doe',
    age: 22,
    netWorth: 14300,
    completionRate: 52,
    financialLiteracyScore: 58,
    skillBreakdown: {budgeting: 45, saving: 55, investing: 32, debtManagement: 60},
    netWorthHistory: [2200, 4500, 7800, 9300, 12000, 14300],
    recentActivity: ['Bought SPY Index Fund', 'Took student loan', 'Paid off credit card'],
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 120,
  },
  {
    userId: 'user-2',
    name: 'Sarah Lin',
    age: 24,
    netWorth: 39200,
    completionRate: 77,
    financialLiteracyScore: 81,
    skillBreakdown: {budgeting: 82, saving: 85, investing: 78, debtManagement: 70},
    netWorthHistory: [5200, 8400, 13500, 21000, 30500, 39200],
    recentActivity: ['Invested in blue-chip ETF', 'Rebalanced portfolio', 'Earned promotion'],
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 90,
  },
  {
    userId: 'user-3',
    name: 'Leo Martin',
    age: 21,
    netWorth: 8200,
    completionRate: 38,
    financialLiteracyScore: 49,
    skillBreakdown: {budgeting: 40, saving: 42, investing: 28, debtManagement: 55},
    netWorthHistory: [800, 1400, 2400, 4700, 6200, 8200],
    recentActivity: ['Opened HYSA', 'Attended budgeting workshop'],
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 200,
  },
  {
    userId: 'user-7',
    name: 'Amelia Hart',
    age: 29,
    netWorth: 52000,
    completionRate: 88,
    financialLiteracyScore: 90,
    skillBreakdown: {budgeting: 90, saving: 92, investing: 85, debtManagement: 88},
    netWorthHistory: [12000, 19000, 26000, 34000, 43000, 52000],
    recentActivity: ['Maxed out 401k', 'Invested in VTI'],
    joinedAt: Date.now() - 1000 * 60 * 60 * 24 * 60,
  },
];

const mapFromArray = (records: UserProgress[]): Record<string, UserProgress> =>
  records.reduce<Record<string, UserProgress>>((acc, user) => {
    acc[user.userId] = user;
    return acc;
  }, {});

interface UsersStore {
  users: Record<string, UserProgress>;
  upsertUser: (user: UserProgress) => void;
  getUserById: (userId: string) => UserProgress | undefined;
  getUsersByIds: (ids: string[]) => UserProgress[];
  resetUserProgress: (userId: string) => void;
}

export const useUsersStore = create<UsersStore>((set, get) => ({
  users: mapFromArray(sampleUsers),
  upsertUser: user =>
    set(state => ({
      users: {...state.users, [user.userId]: user},
    })),
  getUserById: userId => get().users[userId],
  getUsersByIds: ids => ids.map(id => get().users[id]).filter((user): user is UserProgress => Boolean(user)),
  resetUserProgress: userId => {
    const user = get().users[userId];
    if (!user) {
      return;
    }
    const resetUser: UserProgress = {
      ...user,
      completionRate: 0,
      netWorth: 0,
      financialLiteracyScore: 0,
      skillBreakdown: {budgeting: 0, saving: 0, investing: 0, debtManagement: 0},
      netWorthHistory: [0],
      recentActivity: ['Progress reset by organizer'],
    };
    set(state => ({
      users: {...state.users, [userId]: resetUser},
    }));
  },
}));
