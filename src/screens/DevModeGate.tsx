import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, TextInput, TouchableOpacity} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {GroupsStackParamList} from '../navigation/types';
import {useGroupsStore} from '../state/groupsStore';

type Props = NativeStackScreenProps<GroupsStackParamList, 'GroupsGate'>;

export const DevModeGate: React.FC<Props> = ({navigation}) => {
  const {devModeUnlocked, unlockDevMode} = useGroupsStore();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (devModeUnlocked) {
      navigation.replace('GroupsDashboard');
    }
  }, [devModeUnlocked, navigation]);

  const handleSubmit = () => {
    if (password.trim().toLowerCase() === 'devmode') {
      unlockDevMode();
      navigation.replace('GroupsDashboard');
      setPassword('');
      setError('');
      return;
    }
    setError('Incorrect password. Try again or contact an organizer.');
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.lockIcon}>🔐</Text>
        <Text style={styles.title}>Restricted Access</Text>
        <Text style={styles.subtitle}>Enter password to continue.</Text>
        <TextInput
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={text => {
            setPassword(text);
            if (error) {
              setError('');
            }
          }}
          style={styles.input}
        />
        {!!error && <Text style={styles.error}>{error}</Text>}
        <TouchableOpacity style={styles.button} onPress={handleSubmit}>
          <Text style={styles.buttonText}>Enter</Text>
        </TouchableOpacity>
        <Text style={styles.footer}>Authorized personnel only</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#050b19',
    padding: 24,
    justifyContent: 'center',
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowOffset: {width: 0, height: 8},
    shadowRadius: 12,
    elevation: 8,
  },
  lockIcon: {
    fontSize: 48,
    textAlign: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: '#616161',
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    marginBottom: 8,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 12,
    borderRadius: 10,
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    textAlign: 'center',
    fontSize: 16,
  },
  footer: {
    marginTop: 12,
    textAlign: 'center',
    color: '#9e9e9e',
    fontSize: 12,
  },
  error: {
    color: '#d32f2f',
    fontSize: 13,
    marginBottom: 4,
    textAlign: 'center',
  },
});
