import React, {useState} from 'react';
import {Modal, View, Text, StyleSheet, TouchableOpacity, ActivityIndicator} from 'react-native';
import {usePlayerStore} from '../state/playerStore';

export const LifeDecisionModal: React.FC = () => {
  const {pendingLifeDecisions, resolveLifeDecision} = usePlayerStore((state) => ({
    pendingLifeDecisions: state.pendingLifeDecisions,
    resolveLifeDecision: state.resolveLifeDecision,
  }));
  const current = pendingLifeDecisions[0];
  const [loadingChoiceId, setLoadingChoiceId] = useState<string | null>(null);

  if (!current) {
    return null;
  }

  const handleChoice = async (choiceId: string) => {
    setLoadingChoiceId(choiceId);
    try {
      await resolveLifeDecision(current.instanceId, choiceId);
    } finally {
      setLoadingChoiceId(null);
    }
  };

  return (
    <Modal transparent animationType="fade" visible>
      <View style={styles.overlay}>
        <View style={styles.modal}>
          <Text style={styles.category}>{current.event.category.toUpperCase()}</Text>
          <Text style={styles.title}>{current.event.description}</Text>
          {current.event.choices.map((choice) => (
            <TouchableOpacity
              key={choice.id}
              style={styles.choiceButton}
              disabled={!!loadingChoiceId}
              onPress={() => handleChoice(choice.id)}>
              <Text style={styles.choiceLabel}>{choice.label}</Text>
              {choice.description && <Text style={styles.choiceDescription}>{choice.description}</Text>}
              {loadingChoiceId === choice.id && <ActivityIndicator color="#E91E63" style={{marginTop: 8}} />}
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modal: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 420,
  },
  category: {
    color: '#E91E63',
    fontWeight: '700',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 16,
  },
  choiceButton: {
    borderWidth: 1,
    borderColor: '#F8BBD0',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  choiceLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#C2185B',
  },
  choiceDescription: {
    marginTop: 4,
    color: '#616161',
  },
});
