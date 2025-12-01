import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import type {UserProgress} from '../../data/types';

interface GroupUsersProps {
  users: UserProgress[];
  onSelect: (user: UserProgress) => void;
  isOrganizer: boolean;
}

export const GroupUsers: React.FC<GroupUsersProps> = ({users, onSelect, isOrganizer}) => {
  if (!isOrganizer) {
    return (
      <View style={styles.lockedCard}>
        <Text style={styles.lockedTitle}>Organizer Access Only</Text>
        <Text style={styles.lockedSubtitle}>Contact your group organizer to view detailed progress.</Text>
      </View>
    );
  }

  return (
    <View>
      <Text style={styles.header}>Users</Text>
      {users.map(user => (
        <View key={user.userId} style={styles.card}>
          <View style={styles.cardRow}>
            <View>
              <Text style={styles.name}>{user.name}</Text>
              <Text style={styles.meta}>Completion: {user.completionRate}%</Text>
              <Text style={styles.meta}>Net Worth: ${user.netWorth.toLocaleString()}</Text>
              <Text style={styles.meta}>Financial Score: {user.financialLiteracyScore}/100</Text>
            </View>
            <TouchableOpacity style={styles.detailButton} onPress={() => onSelect(user)}>
              <Text style={styles.detailButtonText}>View Detail</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.skillsRow}>
            <SkillBar label="Budgeting" value={user.skillBreakdown.budgeting} />
            <SkillBar label="Saving" value={user.skillBreakdown.saving} />
            <SkillBar label="Investing" value={user.skillBreakdown.investing} />
            <SkillBar label="Debt" value={user.skillBreakdown.debtManagement} />
          </View>
        </View>
      ))}
    </View>
  );
};

const SkillBar: React.FC<{label: string; value: number}> = ({label, value}) => (
  <View style={styles.skillBar}>
    <View style={styles.skillHeader}>
      <Text style={styles.skillLabel}>{label}</Text>
      <Text style={styles.skillValue}>{value}</Text>
    </View>
    <View style={styles.skillTrack}>
      <View style={[styles.skillFill, {width: `${Math.min(value, 100)}%`}]} />
    </View>
  </View>
);

const styles = StyleSheet.create({
  header: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111827',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 8,
    elevation: 2,
  },
  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  name: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  meta: {
    fontSize: 13,
    color: '#6b7280',
    marginTop: 4,
  },
  detailButton: {
    backgroundColor: '#111827',
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginLeft: 12,
  },
  detailButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  skillsRow: {
    marginTop: 16,
  },
  skillBar: {
    marginBottom: 10,
  },
  skillHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  skillLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  skillValue: {
    fontSize: 12,
    fontWeight: '600',
    color: '#111827',
  },
  skillTrack: {
    marginTop: 4,
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 999,
  },
  skillFill: {
    height: 8,
    borderRadius: 999,
    backgroundColor: '#2563eb',
  },
  lockedCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  lockedTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  lockedSubtitle: {
    color: '#6b7280',
    textAlign: 'center',
  },
});
