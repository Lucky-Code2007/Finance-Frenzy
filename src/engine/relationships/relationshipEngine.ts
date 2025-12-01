import {
  LifeEvent,
  PlayerState,
  Relationship,
  RelationshipActionType,
  RelationshipsViewModel,
  RelationshipType,
} from '../../types';

const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(max, value));

const RELATIONSHIP_ACTION_EFFECTS: Record<
  RelationshipActionType,
  {closenessDelta: number; happinessDelta?: number; cashCost?: number}
> = {
  spend_time: {closenessDelta: 6, happinessDelta: 4},
  gift: {closenessDelta: 8, happinessDelta: 5, cashCost: 150},
  serious_talk: {closenessDelta: 4, happinessDelta: 2},
  move_in: {closenessDelta: 12, happinessDelta: 6},
  propose: {closenessDelta: 15, happinessDelta: 8, cashCost: 500},
  breakup: {closenessDelta: -40, happinessDelta: -10},
};

export function createDefaultRelationships(): Relationship[] {
  return [
    {
      id: 'parent-1',
      name: 'Mom',
      type: 'parent',
      closeness: 80,
      happinessImpact: 5,
      yearsKnown: 18,
      personalityTraits: ['supportive'],
      flags: ['family'],
    },
    {
      id: 'friend-1',
      name: 'Alex',
      type: 'friend',
      closeness: 60,
      happinessImpact: 3,
      yearsKnown: 4,
      personalityTraits: ['ambitious'],
    },
    {
      id: 'romantic-1',
      name: 'Jamie',
      type: 'romantic',
      closeness: 65,
      happinessImpact: 6,
      yearsKnown: 2,
      personalityTraits: ['supportive', 'creative'],
    },
  ];
}

export function relationshipAction(state: PlayerState, relationshipId: string, action: RelationshipActionType): {patch: Partial<PlayerState>; log?: LifeEvent} {
  const relationship = state.relationships.find((rel) => rel.id === relationshipId);
  if (!relationship) {
    return {patch: {}};
  }

  const effect = RELATIONSHIP_ACTION_EFFECTS[action];
  if (!effect) {
    return {patch: {}};
  }

  const updatedRelationships = state.relationships.map((rel) => {
    if (rel.id === relationshipId) {
      return {
        ...rel,
        closeness: clamp(rel.closeness + effect.closenessDelta, 0, 100),
      };
    }
    return rel;
  });

  const patch: Partial<PlayerState> = {
    relationships: updatedRelationships,
    happiness: clamp(state.happiness + (effect.happinessDelta || 0), 0, 100),
  };

  if (effect.cashCost) {
    patch.cash = Math.max(0, state.cash - effect.cashCost);
  }

  const log: LifeEvent = {
    id: `rel-${Date.now()}`,
    eventId: `relationship-${action}`,
    title: `${relationship.name} (${relationship.type})`,
    description: `You chose to ${action.replace('_', ' ')}.`,
    age: state.age,
    timestamp: Date.now(),
    categories: ['relationships'],
    relatedRelationshipId: relationshipId,
    effects: {
      money: effect.cashCost ? -effect.cashCost : 0,
      happiness: effect.happinessDelta || 0,
    },
  };

  if (action === 'move_in') {
    patch.flags = {
      ...state.flags,
      living_with_partner: true,
    };
  }

  if (action === 'breakup' && relationship.type === 'romantic') {
    patch.currentPartnerId = undefined;
  }

  if (action === 'propose' && relationship.type === 'romantic') {
    patch.currentSpouseId = relationship.id;
    patch.currentPartnerId = relationship.id;
    patch.relationships = updatedRelationships.map((rel) =>
      rel.id === relationshipId
        ? {
            ...rel,
            type: 'spouse' as RelationshipType,
            isMarriedToPlayer: true,
          }
        : rel,
    );
  }

  return {patch, log};
}

export function getRelationshipsViewModel(state: Pick<PlayerState, 'relationships' | 'currentPartnerId' | 'currentSpouseId'>): RelationshipsViewModel[] {
  return state.relationships.map((relationship) => ({
    id: relationship.id,
    name: relationship.name,
    type: relationship.type,
    closeness: relationship.closeness,
    closenessLabel: relationship.closeness > 70 ? 'Very Close' : relationship.closeness > 40 ? 'Good' : 'Distant',
    yearsKnown: relationship.yearsKnown,
    flags: relationship.flags,
    personalityTraits: relationship.personalityTraits,
    isPartner: relationship.id === state.currentPartnerId,
    isSpouse: relationship.id === state.currentSpouseId,
  }));
}
