import React from 'react';
import {View, Text, StyleSheet, ScrollView, Dimensions} from 'react-native';
import {LineChart} from 'react-native-chart-kit';
import {usePlayerStore} from '../state/playerStore';

const screenWidth = Dimensions.get('window').width;

export const StatsScreen: React.FC = () => {
  const {age, netWorth, cash, creditScore, health, happiness, lifeEvents, investments, debts} = usePlayerStore();

  // Generate sample net worth history (in a real app, this would be stored)
  const netWorthHistory = Array.from({length: Math.min(age - 17, 20)}, (_, i) => {
    // Simulate growth over time
    const base = 1000;
    const growth = (i + 1) * 5000;
    return base + growth + Math.random() * 10000;
  });

  const formatMoney = (amount: number): string => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(2)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${Math.round(amount).toLocaleString()}`;
  };

  const totalDebt = debts.reduce((sum, debt) => sum + debt.principal, 0);
  const totalInvestments = investments.reduce((sum, inv) => sum + inv.currentValue, 0);

  const chartData = {
    labels: netWorthHistory.map((_, i) => `${age - netWorthHistory.length + i + 1}`),
    datasets: [
      {
        data: netWorthHistory,
        color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
        strokeWidth: 2,
      },
    ],
  };

  const chartConfig = {
    backgroundColor: '#FFFFFF',
    backgroundGradientFrom: '#FFFFFF',
    backgroundGradientTo: '#FFFFFF',
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(76, 175, 80, ${opacity})`,
    labelColor: (opacity = 1) => `rgba(0, 0, 0, ${opacity})`,
    style: {
      borderRadius: 16,
    },
    propsForDots: {
      r: '4',
      strokeWidth: '2',
      stroke: '#4CAF50',
    },
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Net Worth Trend</Text>
        <View style={styles.chartContainer}>
          {netWorthHistory.length > 1 ? (
            <LineChart
              data={chartData}
              width={screenWidth - 64}
              height={220}
              chartConfig={chartConfig}
              bezier
              style={styles.chart}
            />
          ) : (
            <View style={styles.emptyChart}>
              <Text style={styles.emptyChartText}>Not enough data yet</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Financial Summary</Text>
        <View style={styles.card}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Net Worth</Text>
            <Text style={[styles.statValue, styles.positive]}>{formatMoney(netWorth)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Cash</Text>
            <Text style={styles.statValue}>{formatMoney(cash)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Investments</Text>
            <Text style={styles.statValue}>{formatMoney(totalInvestments)}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Total Debt</Text>
            <Text style={[styles.statValue, styles.negative]}>{formatMoney(totalDebt)}</Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Life Stats</Text>
        <View style={styles.card}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Age</Text>
            <Text style={styles.statValue}>{age}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Health</Text>
            <Text style={[styles.statValue, health > 70 ? styles.positive : health > 40 ? styles.warning : styles.negative]}>
              {health}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Happiness</Text>
            <Text style={[styles.statValue, happiness > 70 ? styles.positive : happiness > 40 ? styles.warning : styles.negative]}>
              {happiness}
            </Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Credit Score</Text>
            <Text style={[styles.statValue, creditScore >= 750 ? styles.positive : creditScore >= 670 ? styles.warning : styles.negative]}>
              {creditScore}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Activity</Text>
        <View style={styles.card}>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Life Events</Text>
            <Text style={styles.statValue}>{lifeEvents.length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Active Investments</Text>
            <Text style={styles.statValue}>{investments.length}</Text>
          </View>
          <View style={styles.statRow}>
            <Text style={styles.statLabel}>Active Debts</Text>
            <Text style={styles.statValue}>{debts.length}</Text>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  chartContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  chart: {
    marginVertical: 8,
    borderRadius: 16,
  },
  emptyChart: {
    height: 220,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyChartText: {
    fontSize: 14,
    color: '#757575',
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 16,
    color: '#212121',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  warning: {
    color: '#FF9800',
  },
});

