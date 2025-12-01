import {GameEvent} from '../../types';
import eventsData from '../../data/events.json';

export function selectRandomEvent(age: number, state: any): GameEvent {
  // Filter events by age range if specified
  const ageFilteredEvents = eventsData.events.filter((event: GameEvent) => {
    if (event.ageRange) {
      const min = event.ageRange.min || 0;
      const max = event.ageRange.max || 100;
      return age >= min && age <= max;
    }
    return true;
  });

  // Filter by conditions if specified
  const conditionFilteredEvents = ageFilteredEvents.filter((event: GameEvent) => {
    if (!event.conditions || event.conditions.length === 0) {
      return true;
    }
    
    // Simple condition checking (can be expanded)
    return event.conditions.every((condition) => {
      if (condition === 'has_debt' && state.debts.length > 0) return true;
      if (condition === 'no_debt' && state.debts.length === 0) return true;
      if (condition === 'has_investments' && state.investments.length > 0) return true;
      if (condition === 'has_business' && state.businesses.length > 0) return true;
      if (condition === 'has_career' && state.career) return true;
      if (condition === 'low_cash' && state.cash < 1000) return true;
      if (condition === 'high_cash' && state.cash > 50000) return true;
      return false;
    });
  });

  // Weighted random selection based on probability
  const totalProbability = conditionFilteredEvents.reduce(
    (sum, event) => sum + event.probability,
    0
  );

  let random = Math.random() * totalProbability;
  
  for (const event of conditionFilteredEvents) {
    random -= event.probability;
    if (random <= 0) {
      return event;
    }
  }

  // Fallback to first event if something goes wrong
  return conditionFilteredEvents[0] || eventsData.events[0];
}

export function getEventsByCategory(category: string): GameEvent[] {
  return eventsData.events.filter((event: GameEvent) =>
    event.categories.includes(category)
  );
}

