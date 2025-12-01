import { PlayerState, YearChoice } from '../types';

function makeChoice(id: string, title: string, description: string, category: YearChoice['category']): YearChoice {
  return {
    id,
    title,
    description,
    category,
    options: [],
  };
}

export function generateChoices(state: PlayerState): YearChoice[] {
  const choices: YearChoice[] = [];

  if (state.age === 18 || (state.age >= 17 && state.educationLevel === 'high_school')) {
    choices.push({
      id: 'college_path',
      title: 'Pick your post-school path',
      description: 'Choose how you want to start adulthood.',
      category: 'education',
      options: [
        {
          id: 'uni_loan',
          label: 'University with loans',
          description: 'Take on federal loans and commit to 4 years.',
          effect: { debtDelta: { student: 12000 }, moneyDelta: -2000, flags: ['go_to_college'] },
        },
        {
          id: 'trade',
          label: 'Trade school fast track',
          description: 'Lower tuition, faster graduation.',
          effect: { debtDelta: { student: 6000 }, flags: ['trade_school'] },
        },
        {
          id: 'work',
          label: 'Skip college, start working',
          description: 'No new debt, but fewer career paths.',
          effect: { moneyDelta: 2000, flags: ['start_working'] },
        },
      ],
    });
  }

  // Removed the idle cash investment prompt to prevent repeated popups

  if (state.career && state.skills.customerService > 40) {
    choices.push({
      id: 'career_move',
      title: 'Career checkpoint',
      description: 'Push for a raise or pivot paths.',
      category: 'career',
      options: [
        { id: 'raise', label: 'Negotiate a raise', effect: { moneyDelta: 1000, happinessDelta: 2 } },
        { id: 'switch', label: 'Explore a new role', effect: { happinessDelta: 3, skillsDelta: { business: 3 } } },
      ],
    });
  }

  if (choices.length < 2) {
    // Intentionally removed the lifestyle fallback choice to avoid spamming this modal
  }

  return choices.slice(0, 5);
}
