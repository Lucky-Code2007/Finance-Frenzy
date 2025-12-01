import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import {LifeEvent} from '../types';

interface EventCardProps {
  event: LifeEvent;
}

const categoryColors: {[key: string]: string} = {
  Finance: '#4CAF50',
  Career: '#2196F3',
  Crisis: '#F44336',
  Investing: '#FF9800',
  Family: '#9C27B0',
  Health: '#E91E63',
  Business: '#00BCD4',
};

export const EventCard: React.FC<EventCardProps> = ({event}) => {
  const getCategoryColor = (categories: string[]): string => {
    return categoryColors[categories[0]] || '#757575';
  };

  const formatMoney = (amount: number): string => {
    if (amount === 0) return '';
    const sign = amount > 0 ? '+' : '';
    return `${sign}$${Math.abs(amount).toLocaleString()}`;
  };

  return (
    <View style={[styles.card, {borderLeftColor: getCategoryColor(event.categories)}]}>
      <View style={styles.header}>
        <View style={styles.categoryContainer}>
          {event.categories.map((cat, idx) => (
            <View
              key={idx}
              style={[
                styles.categoryTag,
                {backgroundColor: getCategoryColor([cat])},
              ]}>
              <Text style={styles.categoryText}>{cat}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.ageText}>Age {event.age}</Text>
      </View>
      
      <Text style={styles.title}>{event.title}</Text>
      <Text style={styles.description}>{event.description}</Text>
      
      {(event.effects.money ||
        event.effects.health ||
        event.effects.happiness ||
        event.effects.creditScore) && (
        <View style={styles.effectsContainer}>
          {event.effects.money !== undefined && event.effects.money !== 0 && (
            <Text style={[styles.effect, event.effects.money > 0 ? styles.positive : styles.negative]}>
              {formatMoney(event.effects.money)}
            </Text>
          )}
          {event.effects.health !== undefined && event.effects.health !== 0 && (
            <Text style={[styles.effect, event.effects.health > 0 ? styles.positive : styles.negative]}>
              Health {event.effects.health > 0 ? '+' : ''}{event.effects.health}
            </Text>
          )}
          {event.effects.happiness !== undefined && event.effects.happiness !== 0 && (
            <Text style={[styles.effect, event.effects.happiness > 0 ? styles.positive : styles.negative]}>
              Happiness {event.effects.happiness > 0 ? '+' : ''}{event.effects.happiness}
            </Text>
          )}
          {event.effects.creditScore !== undefined && event.effects.creditScore !== 0 && (
            <Text style={[styles.effect, event.effects.creditScore > 0 ? styles.positive : styles.negative]}>
              Credit {event.effects.creditScore > 0 ? '+' : ''}{event.effects.creditScore}
            </Text>
          )}
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginVertical: 8,
    marginHorizontal: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  categoryContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  categoryTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    color: '#FFFFFF',
    fontSize: 10,
    fontWeight: '600',
  },
  ageText: {
    fontSize: 12,
    color: '#757575',
    fontWeight: '500',
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 6,
  },
  description: {
    fontSize: 14,
    color: '#616161',
    lineHeight: 20,
    marginBottom: 12,
  },
  effectsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
  },
  effect: {
    fontSize: 13,
    fontWeight: '600',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
});

