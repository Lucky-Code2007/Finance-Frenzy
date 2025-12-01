import React, {useState} from 'react';
import {Modal, View, Text, StyleSheet, TouchableOpacity, TextInput} from 'react-native';
import type {OrganizationType} from '../../data/types';

interface CreateGroupModalProps {
  visible: boolean;
  onClose: () => void;
  onSubmit: (name: string, organizationType: OrganizationType, description?: string) => void;
}

const organizationOptions: {label: string; value: OrganizationType}[] = [
  {label: 'School', value: 'school'},
  {label: 'Workplace', value: 'workplace'},
  {label: 'Community', value: 'community'},
];

export const CreateGroupModal: React.FC<CreateGroupModalProps> = ({visible, onClose, onSubmit}) => {
  const [name, setName] = useState('');
  const [organizationType, setOrganizationType] = useState<OrganizationType>('school');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setName('');
    setOrganizationType('school');
    setDescription('');
  };

  const handleCreate = () => {
    if (!name.trim()) {
      return;
    }
    onSubmit(name.trim(), organizationType, description.trim() || undefined);
    resetForm();
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>Create New Group</Text>
          <TextInput placeholder="Group name" value={name} onChangeText={setName} style={styles.input} />
          <TextInput
            placeholder="Description (optional)"
            value={description}
            onChangeText={setDescription}
            style={[styles.input, styles.multiline]}
            multiline
          />
          <Text style={styles.subtitle}>Organization Type</Text>
          <View style={styles.typeRow}>
            {organizationOptions.map(option => (
              <TouchableOpacity
                key={option.value}
                style={[styles.typeChip, organizationType === option.value && styles.typeChipActive]}
                onPress={() => setOrganizationType(option.value)}>
                <Text style={[styles.typeLabel, organizationType === option.value && styles.typeLabelActive]}>{option.label}</Text>
              </TouchableOpacity>
            ))}
          </View>
          <View style={styles.actions}>
            <TouchableOpacity style={[styles.button, styles.secondary]} onPress={() => {resetForm(); onClose();}}>
              <Text style={[styles.buttonText, styles.secondaryText]}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.button} onPress={handleCreate} disabled={!name.trim()}>
              <Text style={styles.buttonText}>Create</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    padding: 24,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 20,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '600',
    marginTop: 8,
    marginBottom: 6,
    color: '#555',
  },
  input: {
    borderWidth: 1,
    borderColor: '#e0e0e0',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    fontSize: 16,
  },
  multiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  typeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -4,
  },
  typeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    marginHorizontal: 4,
    marginBottom: 8,
  },
  typeChipActive: {
    backgroundColor: '#111827',
    borderColor: '#111827',
  },
  typeLabel: {
    fontSize: 13,
    color: '#424242',
  },
  typeLabelActive: {
    color: '#fff',
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 12,
  },
  button: {
    backgroundColor: '#111827',
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 10,
    marginLeft: 10,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 15,
  },
  secondary: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#ddd',
  },
  secondaryText: {
    color: '#111827',
  },
});
