import React, {useEffect} from 'react';
import {View, Text, StyleSheet, ScrollView} from 'react-native';
import {NativeStackScreenProps} from '@react-navigation/native-stack';
import {GroupsStackParamList} from '../../navigation/types';
import {useGroupsStore, isOrganizer} from '../../state/groupsStore';
import {useUsersStore} from '../../state/usersStore';
import {GroupOverview} from './GroupOverview';
import {GroupUsers} from './GroupUsers';

type Props = NativeStackScreenProps<GroupsStackParamList, 'GroupDetail'>;

export const GroupDetailScreen: React.FC<Props> = ({route, navigation}) => {
  const {groupId} = route.params;
  const {groups, currentUserId, devModeUnlocked} = useGroupsStore();
  const {getUsersByIds} = useUsersStore();

  useEffect(() => {
    if (!devModeUnlocked) {
      navigation.replace('GroupsGate');
    }
  }, [devModeUnlocked, navigation]);

  const group = groups.find(g => g.id === groupId);
  const memberUsers = group ? getUsersByIds(group.members) : [];

  if (!group) {
    return (
      <View style={styles.container}>
        <Text style={styles.message}>Group not found.</Text>
      </View>
    );
  }

  const organizerView = isOrganizer(currentUserId, group);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <GroupOverview group={group} users={memberUsers} currentUserId={currentUserId} />
      <View style={{marginTop: 24}}>
        <GroupUsers
          users={memberUsers}
          isOrganizer={organizerView}
          onSelect={user => navigation.navigate('UserDetail', {groupId: group.id, userId: user.userId})}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  message: {
    textAlign: 'center',
    marginTop: 40,
    fontSize: 16,
  },
});
