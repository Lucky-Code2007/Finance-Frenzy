import React, {useEffect, useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {GroupsStackParamList} from '../../navigation/types';
import {useGroupsStore} from '../../state/groupsStore';
import {CreateGroupModal} from './CreateGroupModal';
import type {OrganizationType} from '../../data/types';

type Props = NativeStackScreenProps<GroupsStackParamList, 'GroupsDashboard'>;

export const GroupsDashboard: React.FC<Props> = ({navigation}) => {
  const {groups, devModeUnlocked, currentUserId, createGroup} = useGroupsStore();
  const [modalVisible, setModalVisible] = useState(false);

  useEffect(() => {
    if (!devModeUnlocked) {
      navigation.replace('GroupsGate');
    }
  }, [devModeUnlocked, navigation]);

  const managedGroups = groups.filter(group => group.organizer === currentUserId);

  const handleCreateGroup = (name: string, organizationType: OrganizationType, description?: string) => {
    createGroup(name, organizationType, description);
  };

  const handleJoinGroup = () => {
    Alert.alert('Coming soon', 'Access codes and invitations are coming in a future update.');
  };

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>Groups</Text>
          <Text style={styles.subtitle}>Organization management tools</Text>
        </View>
        <View style={styles.actionsRow}>
          <TouchableOpacity style={styles.primaryButton} onPress={() => setModalVisible(true)}>
            <Text style={styles.primaryText}>Create New Group</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.secondaryButton} onPress={handleJoinGroup}>
            <Text style={styles.secondaryText}>Join via Access Code</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Your Groups</Text>
          {managedGroups.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>No groups yet</Text>
              <Text style={styles.emptySubtitle}>Create one to start tracking schools, teams, or cohorts.</Text>
            </View>
          ) : (
            managedGroups.map(group => (
              <View key={group.id} style={styles.groupCard}>
                <View>
                  <Text style={styles.groupName}>{group.name}</Text>
                  <Text style={styles.groupMeta}>
                    {group.organizationType.charAt(0).toUpperCase() + group.organizationType.slice(1)} •{' '}
                    {new Date(group.createdAt).toLocaleDateString()}
                  </Text>
                  <Text style={styles.groupMeta}>Members: {group.metrics.totalUsers || group.members.length}</Text>
                </View>
                <TouchableOpacity style={styles.viewButton} onPress={() => navigation.navigate('GroupDetail', {groupId: group.id})}>
                  <Text style={styles.viewButtonText}>View Details</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>
      </ScrollView>
      <CreateGroupModal visible={modalVisible} onClose={() => setModalVisible(false)} onSubmit={handleCreateGroup} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 4,
  },
  actionsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  primaryButton: {
    flexBasis: '48%',
    backgroundColor: '#111827',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  primaryText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  secondaryButton: {
    flexBasis: '48%',
    borderWidth: 1,
    borderColor: '#d1d5db',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 12,
  },
  secondaryText: {
    color: '#111827',
    textAlign: 'center',
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    marginBottom: 12,
    color: '#111827',
  },
  groupCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowOffset: {width: 0, height: 4},
    shadowRadius: 10,
    elevation: 3,
  },
  groupName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0f172a',
  },
  groupMeta: {
    color: '#6b7280',
    marginTop: 4,
  },
  viewButton: {
    marginTop: 12,
    borderRadius: 10,
    paddingVertical: 10,
    backgroundColor: '#111827',
  },
  viewButtonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
  emptyCard: {
    backgroundColor: '#fff',
    borderRadius: 14,
    padding: 24,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 6,
  },
  emptySubtitle: {
    color: '#6b7280',
    textAlign: 'center',
  },
});
