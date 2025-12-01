import React from 'react';
import {View, StyleSheet, FlatList, Text} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {Header} from '../components/Header';
import {EventCard} from '../components/EventCard';
import {AgeButton} from '../components/AgeButton';
import {LifeDecisionModal} from '../components/LifeDecisionModal';

export const LifeScreen: React.FC = () => {
  const {lifeEvents, ageUp, pendingLifeDecisions} = usePlayerStore();

  return (
    <View style={styles.container}>
      <Header />
      {lifeEvents.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>Your life story begins here!</Text>
          <Text style={styles.emptySubtext}>Tap "AGE UP" to start your journey</Text>
        </View>
      ) : (
        <FlatList
          data={lifeEvents}
          keyExtractor={(item) => item.id}
          renderItem={({item}) => <EventCard event={item} />}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}
      <LifeDecisionModal />
      <AgeButton onPress={ageUp} disabled={pendingLifeDecisions.length > 0} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  listContent: {
    paddingBottom: 16,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
  },
});
