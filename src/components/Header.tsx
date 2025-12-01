import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {InfoIcon} from './InfoIcon';
import {EDUCATIONAL_CONTENT} from '../data/educationalContent';

export const Header: React.FC = () => {
  const {age, cash, netWorth, health, happiness, creditScore} = usePlayerStore();

  const formatMoney = (amount: number): string => {
    if (amount >= 1000000) {
      return `$${(amount / 1000000).toFixed(2)}M`;
    }
    if (amount >= 1000) {
      return `$${(amount / 1000).toFixed(1)}K`;
    }
    return `$${Math.round(amount).toLocaleString()}`;
  };

  const getHealthColor = (value: number): string => {
    if (value > 70) return '#4CAF50';
    if (value > 40) return '#FF9800';
    return '#F44336';
  };

  const getHappinessColor = (value: number): string => {
    if (value > 70) return '#4CAF50';
    if (value > 40) return '#FF9800';
    return '#F44336';
  };

  const getCreditColor = (score: number): string => {
    if (score >= 750) return '#4CAF50';
    if (score >= 670) return '#FF9800';
    return '#F44336';
  };

  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Age</Text>
          <Text style={styles.statValue}>{age}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Cash</Text>
          <Text style={styles.statValue}>{formatMoney(cash)}</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statLabel}>Net Worth</Text>
          <Text style={[styles.statValue, styles.netWorth]}>{formatMoney(netWorth)}</Text>
        </View>
      </View>
      
      <View style={styles.metersRow}>
        <View style={styles.meterContainer}>
          <Text style={styles.meterLabel}>Health</Text>
          <View style={styles.meterBar}>
            <View
              style={[
                styles.meterFill,
                {width: `${health}%`, backgroundColor: getHealthColor(health)},
              ]}
            />
          </View>
          <Text style={styles.meterValue}>{health}</Text>
        </View>
        
        <View style={styles.meterContainer}>
          <Text style={styles.meterLabel}>Happiness</Text>
          <View style={styles.meterBar}>
            <View
              style={[
                styles.meterFill,
                {width: `${happiness}%`, backgroundColor: getHappinessColor(happiness)},
              ]}
            />
          </View>
          <Text style={styles.meterValue}>{happiness}</Text>
        </View>
        
        <View style={styles.meterContainer}>
          <View style={styles.meterLabelRow}>
            <Text style={styles.meterLabel}>Credit</Text>
            <InfoIcon
              title={EDUCATIONAL_CONTENT.creditScore.title}
              content={EDUCATIONAL_CONTENT.creditScore.content}
            />
          </View>
          <View style={styles.meterBar}>
            <View
              style={[
                styles.meterFill,
                {width: `${((creditScore - 300) / 550) * 100}%`, backgroundColor: getCreditColor(creditScore)},
              ]}
            />
          </View>
          <Text style={[styles.meterValue, {color: getCreditColor(creditScore)}]}>{creditScore}</Text>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
  },
  statBox: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  netWorth: {
    color: '#4CAF50',
  },
  metersRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  meterContainer: {
    flex: 1,
  },
  meterLabel: {
    fontSize: 10,
    color: '#757575',
    marginBottom: 4,
  },
  meterLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  meterBar: {
    height: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 4,
  },
  meterFill: {
    height: '100%',
    borderRadius: 4,
  },
  meterValue: {
    fontSize: 11,
    fontWeight: '600',
    color: '#212121',
  },
});

