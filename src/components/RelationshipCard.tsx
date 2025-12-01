import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {RelationshipsViewModel, RelationshipActionType} from '../types';

interface Props {
  relationship: RelationshipsViewModel;
  onAction: (id: string, action: RelationshipActionType) => void;
}

export const RelationshipCard: React.FC<Props> = ({relationship, onAction}) => {
  const handleAction = (action: RelationshipActionType) => () => onAction(relationship.id, action);

  return (
    <View style={styles.card}>
      <View style={styles.header}>
        <View>
          <Text style={styles.name}>{relationship.name}</Text>
          <Text style={styles.description}>
            {relationship.type.toUpperCase()} • Known {relationship.yearsKnown}+ yrs
          </Text>
        </View>
        <Text style={styles.closeness}>{relationship.closeness}%</Text>
      </View>
      {relationship.flags && relationship.flags.length > 0 && (
        <Text style={styles.flags}>{relationship.flags.join(', ')}</Text>
      )}
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionButton} onPress={handleAction('spend_time')}>
          <Text style={styles.actionText}>Spend Time</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionButton} onPress={handleAction('gift')}>
          <Text style={styles.actionText}>Gift</Text>
        </TouchableOpacity>
        {relationship.isPartner && (
          <TouchableOpacity style={styles.actionButton} onPress={handleAction('move_in')}>
            <Text style={styles.actionText}>Move In</Text>
          </TouchableOpacity>
        )}
        {relationship.isPartner && (
          <TouchableOpacity style={styles.breakButton} onPress={handleAction('breakup')}>
            <Text style={styles.breakText}>Break Up</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 16,
    marginVertical: 8,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  description: {
    color: '#757575',
    marginTop: 2,
  },
  closeness: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#E91E63',
  },
  flags: {
    fontSize: 12,
    color: '#9E9E9E',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  actionButton: {
    backgroundColor: '#FCE4EC',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  actionText: {
    color: '#E91E63',
    fontWeight: '600',
  },
  breakButton: {
    backgroundColor: '#FFEBEE',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    marginRight: 8,
    marginBottom: 8,
  },
  breakText: {
    color: '#D32F2F',
    fontWeight: '600',
  },
});
