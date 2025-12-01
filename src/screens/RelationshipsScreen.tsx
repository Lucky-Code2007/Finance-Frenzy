import React from 'react';
import {View, FlatList, StyleSheet} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {getRelationshipsViewModel} from '../engine/relationships/relationshipEngine';
import {RelationshipCard} from '../components/RelationshipCard';
import {RelationshipActionType} from '../types';

export const RelationshipsScreen: React.FC = () => {
  const {relationshipAction, relationships, currentPartnerId, currentSpouseId} = usePlayerStore((state) => ({
    relationshipAction: state.relationshipAction,
    relationships: state.relationships,
    currentPartnerId: state.currentPartnerId,
    currentSpouseId: state.currentSpouseId,
  }));

  const viewModel = getRelationshipsViewModel({
    relationships,
    currentPartnerId,
    currentSpouseId,
  });

  const handleAction = (id: string, action: RelationshipActionType) => {
    relationshipAction(id, action);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={viewModel}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        renderItem={({item}) => <RelationshipCard relationship={item} onAction={handleAction} />}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
    padding: 16,
  },
  listContent: {
    paddingBottom: 24,
  },
});
