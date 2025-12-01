import React, {useMemo} from 'react';
import {View, Text, StyleSheet, Dimensions} from 'react-native';
import {PieChart, BarChart} from 'react-native-chart-kit';
import type {Group, UserProgress} from '../../data/types';

const screenWidth = Dimensions.get('window').width - 32;

interface GroupOverviewProps {
  group: Group;
  users: UserProgress[];
  currentUserId: string;
}

const chartConfig = {
  backgroundColor: '#fff',
  backgroundGradientFrom: '#fff',
  backgroundGradientTo: '#fff',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(17, 24, 39, ${opacity})`,
  labelColor: () => '#6b7280',
  propsForDots: {
    r: '4',
  },
};

export const GroupOverview: React.FC<GroupOverviewProps> = ({group, users, currentUserId}) => {
  const averageSkillScores = useMemo(() => {
    if (!users.length) {
      return {budgeting: 0, saving: 0, investing: 0, debtManagement: 0};
    }
    const totals = users.reduce(
      (acc, user) => {
        acc.budgeting += user.skillBreakdown.budgeting;
        acc.saving += user.skillBreakdown.saving;
        acc.investing += user.skillBreakdown.investing;
        acc.debtManagement += user.skillBreakdown.debtManagement;
        return acc;
      },
      {budgeting: 0, saving: 0, investing: 0, debtManagement: 0},
    );
    return {
      budgeting: Math.round(totals.budgeting / users.length),
      saving: Math.round(totals.saving / users.length),
      investing: Math.round(totals.investing / users.length),
      debtManagement: Math.round(totals.debtManagement / users.length),
    };
  }, [users]);

  const pieData = [
    {
      name: 'Beginner',
      population: group.metrics.distribution.beginner,
      color: '#fde047',
      legendFontColor: '#374151',
      legendFontSize: 12,
    },
    {
      name: 'Intermediate',
      population: group.metrics.distribution.intermediate,
      color: '#fb7185',
      legendFontColor: '#374151',
      legendFontSize: 12,
    },
    {
      name: 'Advanced',
      population: group.metrics.distribution.advanced,
      color: '#38bdf8',
      legendFontColor: '#374151',
      legendFontSize: 12,
    },
  ];

  const barChartData = {
    labels: ['Budgeting', 'Saving', 'Investing', 'Debt'],
    datasets: [
      {
        data: [
          averageSkillScores.budgeting,
          averageSkillScores.saving,
          averageSkillScores.investing,
          averageSkillScores.debtManagement,
        ],
      },
    ],
  };

  return (
    <View style={styles.container}>
      <View style={styles.headerCard}>
        <View>
          <Text style={styles.groupName}>{group.name}</Text>
          <Text style={styles.groupMeta}>
            {group.organizationType.charAt(0).toUpperCase() + group.organizationType.slice(1)} • Organizer:{' '}
            {group.organizer === currentUserId ? 'You' : group.organizer}
          </Text>
          {!!group.description && <Text style={styles.description}>{group.description}</Text>}
        </View>
      </View>

      <View style={styles.summaryRow}>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Total Members</Text>
          <Text style={styles.metricValue}>{group.metrics.totalUsers}</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Avg Completion</Text>
          <Text style={styles.metricValue}>{group.metrics.avgCompletion}%</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Avg Net Worth</Text>
          <Text style={styles.metricValue}>${group.metrics.avgNetWorth.toLocaleString()}</Text>
        </View>
        <View style={styles.metricCard}>
          <Text style={styles.metricLabel}>Fin-Lit Score</Text>
          <Text style={styles.metricValue}>{group.metrics.avgFinancialScore}/100</Text>
        </View>
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Financial Literacy Distribution</Text>
        <PieChart
          data={pieData}
          width={screenWidth}
          height={220}
          chartConfig={chartConfig}
          accessor="population"
          backgroundColor="transparent"
          paddingLeft="0"
          absolute
        />
      </View>

      <View style={styles.chartCard}>
        <Text style={styles.sectionTitle}>Average Competency Scores</Text>
        <BarChart
          data={barChartData}
          width={screenWidth}
          height={220}
          chartConfig={chartConfig}
          withInnerLines={false}
          fromZero
          showValuesOnTopOfBars
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: '100%',
  },
  headerCard: {
    backgroundColor: '#111827',
    borderRadius: 16,
    padding: 20,
  },
  groupName: {
    color: '#fff',
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 6,
  },
  groupMeta: {
    color: '#f3f4f6',
    fontSize: 14,
  },
  description: {
    color: '#d1d5db',
    marginTop: 8,
    lineHeight: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  metricCard: {
    width: '48%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 3},
    shadowRadius: 6,
    elevation: 2,
    marginBottom: 12,
  },
  metricLabel: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  metricValue: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  chartCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 10,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111827',
  },
});
