import React from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert} from 'react-native';
import {usePlayerStore} from '../state/playerStore';

export const SettingsScreen: React.FC = () => {
  const {resetGame, loadGame} = usePlayerStore();

  const handleReset = () => {
    Alert.alert(
      'Reset Game',
      'Are you sure you want to reset your game? This cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            resetGame();
            Alert.alert('Game Reset', 'Your game has been reset.');
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Game Settings</Text>
        
        <TouchableOpacity style={styles.button} onPress={loadGame}>
          <Text style={styles.buttonText}>Load Game</Text>
          <Text style={styles.buttonSubtext}>Load your saved progress</Text>
        </TouchableOpacity>

        <TouchableOpacity style={[styles.button, styles.dangerButton]} onPress={handleReset}>
          <Text style={[styles.buttonText, styles.dangerButtonText]}>Reset Game</Text>
          <Text style={styles.buttonSubtext}>Start a new game (deletes current progress)</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>About</Text>
        <View style={styles.card}>
          <Text style={styles.aboutText}>
            Finance Frenzy is a financial life simulator game that teaches financial literacy through gameplay.
          </Text>
          <Text style={styles.aboutText}>
            Make financial decisions, manage your money, invest, start businesses, and build generational wealth.
          </Text>
          <Text style={styles.version}>Version 1.0.0</Text>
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
  button: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  dangerButton: {
    borderWidth: 2,
    borderColor: '#F44336',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 4,
  },
  dangerButtonText: {
    color: '#F44336',
  },
  buttonSubtext: {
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
  aboutText: {
    fontSize: 14,
    color: '#616161',
    lineHeight: 20,
    marginBottom: 12,
  },
  version: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 8,
  },
});

