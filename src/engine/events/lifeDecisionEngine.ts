import {
  LifeDecisionEvent,
  LifeEvent,
  LifeEventChoice,
  LifeEventEffect,
  LifeEventCategory,
  PendingLifeDecision,
  PlayerState,
  Relationship,
  RelationshipType,
} from '../../types';
import {getLifeDecisionEvents} from '../../data/lifeDecisionEvents';
import {buyStock} from '../investments/stockEngine';

const makeId = () => `evt-${Date.now()}-${Math.floor(Math.random() * 100000)}`;

export interface ApplyEventResult {
  patch: Partial<PlayerState>;
  lifeEventLog?: LifeEvent;
}

function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}

function relationshipMatchesTarget(relationship: Relationship, change: LifeEventEffect['relationshipChange']) {
  if (!change) {
    return false;
  }
  if (change.relationshipId && relationship.id === change.relationshipId) {
    return true;
  }
  if (change.relationshipType && relationship.type === change.relationshipType) {
    return true;
  }
  return false;
}

export function triggerYearlyEvents(state: PlayerState): LifeDecisionEvent[] {
  const playerAge = state.age;
  const events = getLifeDecisionEvents();

  return events.filter((event) => shouldTriggerEvent(event, playerAge, state));
}

function shouldTriggerEvent(event: LifeDecisionEvent, age: number, state: PlayerState) {
  if (event.minAge && age < event.minAge) {
    return false;
  }
  if (event.maxAge && age > event.maxAge) {
    return false;
  }

  if (event.oncePerLifetime && state.flags?.[`event_${event.id}_completed`]) {
    return false;
  }

  if (event.requiredFlags && event.requiredFlags.some((flag) => !state.flags?.[flag])) {
    return false;
  }

  if (event.excludedFlags && event.excludedFlags.some((flag) => state.flags?.[flag])) {
    return false;
  }

  if (event.requiresRelationshipType) {
    const hasRelationship = state.relationships.some((relationship) => relationship.type === event.requiresRelationshipType);
    if (!hasRelationship) {
      return false;
    }
  }

  if (event.probabilityPerYear && Math.random() > event.probabilityPerYear) {
    return false;
  }

  return true;
}

export function instantiateLifeEvents(events: LifeDecisionEvent[]): PendingLifeDecision[] {
  return events.map((event) => ({
    instanceId: `${event.id}-${makeId()}`,
    surfacedAt: Date.now(),
    event,
  }));
}

export async function applyEventChoice(state: PlayerState, decision: PendingLifeDecision, choiceId: string): Promise<ApplyEventResult> {
  const choice = decision.event.choices.find((c) => c.id === choiceId);
  if (!choice) {
    throw new Error(`Choice ${choiceId} not found for event ${decision.event.id}`);
  }

  let cash = state.cash;
  let health = state.health;
  let happiness = state.happiness;
  let creditScore = state.creditScore;
  let flags = {...state.flags};
  let relationships = [...state.relationships];
  let investmentPositions = state.investmentPositions;
  let investmentTransactions = state.investmentTransactions;

  for (const effect of choice.effects) {
    switch (effect.type) {
      case 'money':
        cash = Math.max(0, cash + (effect.amount || 0));
        break;
      case 'health':
        health = clamp(health + (effect.amount || 0), 0, 100);
        break;
      case 'happiness':
        happiness = clamp(happiness + (effect.amount || 0), 0, 100);
        break;
      case 'career':
        creditScore = clamp(creditScore + (effect.amount || 0), 300, 850);
        break;
      case 'flag':
        if (effect.setFlagTrue) {
          flags = {...flags, [effect.setFlagTrue]: true};
        }
        if (effect.setFlagFalse) {
          const {[effect.setFlagFalse]: _, ...rest} = flags;
          flags = rest;
        }
        break;
      case 'relationship':
        if (effect.relationshipChange) {
          relationships = relationships.map((relationship) => {
            if (relationshipMatchesTarget(relationship, effect.relationshipChange!)) {
              return {
                ...relationship,
                closeness: clamp(relationship.closeness + (effect.relationshipChange?.closenessDelta || 0), 0, 100),
              };
            }
            return relationship;
          });
          if (effect.relationshipChange.happinessDelta) {
            happiness = clamp(happiness + effect.relationshipChange.happinessDelta, 0, 100);
          }
        }
        break;
      case 'investment':
        if (effect.investmentAction) {
          const resultState = await buyStock(
            {
              ...state,
              cash,
              investmentPositions,
              investmentTransactions,
            },
            effect.investmentAction.ticker,
            effect.investmentAction.amount,
            effect.investmentAction.risk,
          );
          cash = resultState.cash;
          investmentPositions = resultState.investmentPositions;
          investmentTransactions = resultState.investmentTransactions;
        }
        break;
      default:
        break;
    }
  }

  const lifeEventLog: LifeEvent = {
    id: makeId(),
    eventId: decision.event.id,
    title: decision.event.description,
    description: choice.description || decision.event.description,
    age: state.age,
    timestamp: Date.now(),
    categories: [decision.event.category.charAt(0).toUpperCase() + decision.event.category.slice(1)],
    choiceId: choice.id,
    choiceLabel: choice.label,
    effects: {
      money: cash - state.cash,
      health: health - state.health,
      happiness: happiness - state.happiness,
      creditScore: creditScore - state.creditScore,
    },
  };

  return {
    patch: {
      cash,
      health,
      happiness,
      creditScore,
      flags: {
        ...flags,
        [`event_${decision.event.id}_completed`]: true,
      },
      relationships,
      investmentPositions,
      investmentTransactions,
    },
    lifeEventLog,
  };
}

/**
 * Example usage:
 *
 * const pendingEvents = instantiateLifeEvents(triggerYearlyEvents(playerState));
 * const result = await applyEventChoice(playerState, pendingEvents[0], pendingEvents[0].event.choices[0].id);
 * const newState = {...playerState, ...result.patch};
 */
