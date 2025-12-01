import React, {useEffect, useMemo} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert, Dimensions} from 'react-native';
import {LineChart, ProgressChart} from 'react-native-chart-kit';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {GroupsStackParamList} from '../../navigation/types';
import {useGroupsStore, isOrganizer} from '../../state/groupsStore';
import {useUsersStore} from '../../state/usersStore';

const chartWidth = Dimensions.get('window').width - 32;

type Props = NativeStackScreenProps<GroupsStackParamList, 'UserDetail'>;

export const UserDetailScreen: React.FC<Props> = ({route, navigation}) => {
  const {groupId, userId} = route.params;
  const {groups, currentUserId, devModeUnlocked} = useGroupsStore();
  const {getUserById, resetUserProgress} = useUsersStore();

  const group = groups.find(g => g.id === groupId);
  const user = getUserById(userId);

  useEffect(() => {
    if (!devModeUnlocked) {
      navigation.replace('GroupsGate');
    }
  }, [devModeUnlocked, navigation]);

  if (!group || !user) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>User details unavailable.</Text>
      </View>
    );
  }

  const organizerView = isOrganizer(currentUserId, group);

  if (!organizerView) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Only organizers can view detailed user progress.</Text>
      </View>
    );
  }

  const netWorthHistory = user.netWorthHistory ?? [0];
  const lineData = {
    labels: netWorthHistory.map((_, index) => `T${index + 1}`),
    datasets: [{data: netWorthHistory}],
  };
  const radarData = {
    labels: ['Budgeting', 'Saving', 'Investing', 'Debt'],
    data: [
      user.skillBreakdown.budgeting / 100,
      user.skillBreakdown.saving / 100,
      user.skillBreakdown.investing / 100,
      user.skillBreakdown.debtManagement / 100,
    ],
  };

  const activityLog = useMemo(() => user.recentActivity ?? ['No activity logged yet'], [user.recentActivity]);

  const handleReset = () => {
    Alert.alert('Reset Progress', 'This will clear the learner’s metrics. Continue?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Reset',
        style: 'destructive',
        onPress: () => resetUserProgress(user.userId),
      },
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.profileCard}>
        <Text style={styles.name}>{user.name}</Text>
        <Text style={styles.meta}>User ID: {user.userId}</Text>
        {user.joinedAt && <Text style={styles.meta}>Joined {new Date(user.joinedAt).toLocaleDateString()}</Text>}
        <View style={styles.statsRow}>
          <Stat label="Completion" value={`${user.completionRate}%`} />
          <Stat label="Net Worth" value={`$${user.netWorth.toLocaleString()}`} />
          <Stat label="Fin-Lit Score" value={`${user.financialLiteracyScore}/100`} />
        </View>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Net Worth History</Text>
        <LineChart
          data={lineData}
          width={chartWidth}
          height={220}
          chartConfig={chartConfig}
          bezier
          style={styles.chart}
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Skill Distribution</Text>
        <ProgressChart
          data={radarData}
          width={chartWidth}
          height={220}
          strokeWidth={12}
          radius={32}
          chartConfig={chartConfig}
          hideLegend={false}
          style={styles.chart}
        />
      </View>

      <View style={styles.activityCard}>
        <Text style={styles.sectionTitle}>Recent Activity</Text>
        {activityLog.map((entry, index) => (
          <Text key={index} style={styles.activityItem}>
            • {entry}
          </Text>
        ))}
      </View>

      <View style={styles.buttonRow}>
        <TouchableOpacity
          style={[styles.actionButton, styles.outlined, styles.firstButton]}
          onPress={() => Alert.alert('Feedback sent', `${user.name} will receive your note soon.`)}>
          <Text style={[styles.actionText, styles.darkText]}>Send Feedback</Text>
        </TouchableOpacity>
        {devModeUnlocked && (
          <TouchableOpacity style={styles.actionButton} onPress={handleReset}>
            <Text style={styles.actionText}>Reset Progress</Text>
          </TouchableOpacity>
        )}
      </View>
    </ScrollView>
  );
};

const Stat: React.FC<{label: string; value: string}> = ({label, value}) => (
  <View style={styles.statCard}>
    <Text style={styles.statLabel}>{label}</Text>
    <Text style={styles.statValue}>{value}</Text>
  </View>
);

const chartConfig = {
  backgroundColor: '#fff',
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(37, 99, 235, ${opacity})`,
  labelColor: () => '#6b7280',
  propsForDots: {
    r: '4',
    strokeWidth: '2',
    stroke: '#2563eb',
  },
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  profileCard: {
    backgroundColor: '#111827',
    padding: 20,
    borderRadius: 18,
    marginBottom: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: '#fff',
  },
  meta: {
    color: '#e5e7eb',
    marginTop: 6,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 16,
    justifyContent: 'space-between',
  },
  statCard: {
    width: '32%',
    backgroundColor: '#1f2937',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  statLabel: {
    color: '#9ca3af',
    fontSize: 12,
  },
  statValue: {
    marginTop: 6,
    fontSize: 18,
    fontWeight: '600',
    color: '#fff',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111827',
  },
  chart: {
    borderRadius: 12,
  },
  activityCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 8,
    elevation: 2,
    marginBottom: 20,
  },
  activityItem: {
    fontSize: 14,
    color: '#4b5563',
    marginBottom: 8,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  actionButton: {
    flex: 1,
    backgroundColor: '#111827',
    paddingVertical: 14,
    borderRadius: 12,
    marginLeft: 12,
  },
  actionText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  outlined: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  firstButton: {
    marginLeft: 0,
  },
  darkText: {
    color: '#111827',
  },
  message: {
    marginTop: 40,
    textAlign: 'center',
    fontSize: 16,
    paddingHorizontal: 16,
  },
});
