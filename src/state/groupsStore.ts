import {create} from 'zustand';
import {persist} from 'zustand/middleware';
import type {StateStorage} from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Group, GroupMetrics, OrganizationType} from '../data/types';

const sampleMetrics = (overrides?: Partial<GroupMetrics>): GroupMetrics => ({
  totalUsers: 24,
  avgCompletion: 48,
  avgNetWorth: 18920,
  avgFinancialScore: 63,
  distribution: {
    beginner: 14,
    intermediate: 7,
    advanced: 3,
  },
  ...overrides,
});

const sampleGroups: Group[] = [
  {
    id: 'group-1',
    name: 'Cypress High School',
    organizationType: 'school',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 32,
    organizer: 'organizer-1',
    members: ['user-1', 'user-2', 'user-3', 'user-4', 'user-5', 'user-6'],
    metrics: sampleMetrics({
      totalUsers: 42,
      avgCompletion: 51,
      avgNetWorth: 18920,
      avgFinancialScore: 66,
      distribution: {beginner: 20, intermediate: 14, advanced: 8},
    }),
    description: 'Personal finance readiness cohort for upperclassmen.',
  },
  {
    id: 'group-2',
    name: 'NovaTech Workplace',
    organizationType: 'workplace',
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 12,
    organizer: 'organizer-1',
    members: ['user-7', 'user-8', 'user-9', 'user-10'],
    metrics: sampleMetrics({
      totalUsers: 18,
      avgCompletion: 64,
      avgNetWorth: 32950,
      avgFinancialScore: 72,
      distribution: {beginner: 6, intermediate: 7, advanced: 5},
    }),
    description: 'Career accelerator cohort for new hires.',
  },
];

export interface GroupsStore {
  devModeUnlocked: boolean;
  groups: Group[];
  currentUserId: string;
  selectedGroupId?: string;
  unlockDevMode: () => void;
  createGroup: (name: string, organizationType: OrganizationType, description?: string) => void;
  setSelectedGroup: (groupId?: string) => void;
  addMemberToGroup: (groupId: string, userId: string) => void;
  updateGroupMetrics: (groupId: string, metrics: GroupMetrics) => void;
}

const storageAdapter: StateStorage = {
  getItem: async (name: string) => {
    const value = await AsyncStorage.getItem(name);
    return value ?? null;
  },
  setItem: async (name: string, value: string) => {
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name: string) => {
    await AsyncStorage.removeItem(name);
  },
};

export const useGroupsStore = create(
  persist<GroupsStore>(
    (set, get) => ({
      devModeUnlocked: false,
      groups: sampleGroups,
      currentUserId: 'organizer-1',
      selectedGroupId: undefined,
      unlockDevMode: () => set({devModeUnlocked: true}),
      createGroup: (name, organizationType, description) => {
        const newGroup: Group = {
          id: `group-${Date.now()}`,
          name,
          organizationType,
          createdAt: Date.now(),
          organizer: get().currentUserId,
          members: [],
          description,
          metrics: sampleMetrics({totalUsers: 0, avgCompletion: 0, avgNetWorth: 0, avgFinancialScore: 0, distribution: {beginner: 0, intermediate: 0, advanced: 0}}),
        };
        set({groups: [newGroup, ...get().groups]});
      },
      setSelectedGroup: groupId => set({selectedGroupId: groupId}),
      addMemberToGroup: (groupId, userId) => {
        set(state => ({
          groups: state.groups.map(group =>
            group.id === groupId && !group.members.includes(userId)
              ? {...group, members: [...group.members, userId], metrics: {...group.metrics, totalUsers: group.metrics.totalUsers + 1}}
              : group,
          ),
        }));
      },
      updateGroupMetrics: (groupId, metrics) => {
        set(state => ({
          groups: state.groups.map(group => (group.id === groupId ? {...group, metrics} : group)),
        }));
      },
    }),
    {
      name: 'groups-store',
      getStorage: () => storageAdapter,
      partialize: state => ({devModeUnlocked: state.devModeUnlocked, groups: state.groups, currentUserId: state.currentUserId}),
    },
  ),
);

export const isOrganizer = (userId: string, group?: Group | null): boolean => {
  if (!group) {
    return false;
  }
  return group.organizer === userId;
};
