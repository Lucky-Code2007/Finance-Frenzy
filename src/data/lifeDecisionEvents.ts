import {LifeDecisionEvent} from '../types';

export const lifeDecisionEvents: LifeDecisionEvent[] = [
  {
    id: 'career-switch-offer',
    category: 'career',
    minAge: 22,
    maxAge: 55,
    probabilityPerYear: 0.25,
    description:
      'A recruiter reaches out with an offer to join a fast-growing startup. The pay is higher but the workload is intense.',
    choices: [
      {
        id: 'switch',
        label: 'Switch jobs for growth',
        description: 'Take on the risk for more money (and stress).',
        effects: [
          {type: 'money', amount: 5000},
          {type: 'happiness', amount: -5},
          {type: 'flag', setFlagTrue: 'recent_job_switch'},
        ],
      },
      {
        id: 'stay',
        label: 'Stay for stability',
        description: 'Remain in your current role and focus on balance.',
        effects: [
          {type: 'happiness', amount: 3},
          {type: 'flag', setFlagFalse: 'recent_job_switch'},
        ],
      },
    ],
  },
  {
    id: 'career-mentorship',
    category: 'career',
    minAge: 25,
    maxAge: 45,
    probabilityPerYear: 0.2,
    description: 'A respected leader offers to mentor you if you invest time in weekly sessions.',
    choices: [
      {
        id: 'mentor_accept',
        label: 'Accept mentorship',
        effects: [
          {type: 'happiness', amount: 4},
          {type: 'flag', setFlagTrue: 'has_mentor'},
        ],
      },
      {
        id: 'mentor_decline',
        label: 'Decline (too busy)',
        effects: [
          {type: 'happiness', amount: -2},
        ],
      },
    ],
  },
  {
    id: 'finance-rental-property',
    category: 'finance',
    minAge: 24,
    probabilityPerYear: 0.18,
    description: 'A friend invites you to co-invest in a rental property in a growing neighborhood.',
    choices: [
      {
        id: 'invest_in_property',
        label: 'Invest $15,000',
        description: 'High upfront cost but long-term gains.',
        effects: [
          {type: 'money', amount: -15000},
          {type: 'flag', setFlagTrue: 'owns_rental_property'},
        ],
      },
      {
        id: 'pass_property',
        label: 'Pass on the deal',
        effects: [
          {type: 'happiness', amount: 1},
        ],
      },
    ],
  },
  {
    id: 'finance-bullish-stock',
    category: 'finance',
    minAge: 21,
    probabilityPerYear: 0.15,
    description:
      'Analysts are calling HYPEX a “strong buy.” It is a volatile, bullish stock with potential upside.',
    choices: [
      {
        id: 'buy_bullish',
        label: 'Invest $2,000 in HYPEX',
        effects: [
          {
            type: 'investment',
            investmentAction: {
              action: 'buy',
              ticker: 'HYPEX',
              amount: 2000,
              risk: 'bullish',
              label: 'Bullish Stock',
            },
          },
        ],
      },
      {
        id: 'skip_bullish',
        label: 'Skip the hype',
        effects: [
          {type: 'happiness', amount: -1},
        ],
      },
    ],
  },
  {
    id: 'lifestyle-expensive-trip',
    category: 'lifestyle',
    minAge: 20,
    probabilityPerYear: 0.3,
    description: 'Friends invite you on an expensive trip abroad to celebrate a milestone.',
    choices: [
      {
        id: 'take_trip',
        label: 'Go on the trip ($3,000)',
        effects: [
          {type: 'money', amount: -3000},
          {type: 'happiness', amount: 8},
        ],
      },
      {
        id: 'skip_trip',
        label: 'Save the money',
        effects: [
          {type: 'happiness', amount: -2},
        ],
      },
    ],
  },
  {
    id: 'relationship-move-in',
    category: 'relationships',
    minAge: 21,
    probabilityPerYear: 0.2,
    requiresRelationshipType: 'romantic',
    description: 'Your partner asks if you want to move in together.',
    choices: [
      {
        id: 'move_in_yes',
        label: 'Move in together',
        effects: [
          {
            type: 'relationship',
            relationshipChange: {
              relationshipType: 'romantic',
              closenessDelta: 10,
              happinessDelta: 5,
            },
          },
          {type: 'money', amount: 2000},
          {type: 'flag', setFlagTrue: 'living_with_partner'},
        ],
      },
      {
        id: 'move_in_not_yet',
        label: 'Not yet',
        effects: [
          {
            type: 'relationship',
            relationshipChange: {
              relationshipType: 'romantic',
              closenessDelta: -8,
              happinessDelta: -4,
            },
          },
        ],
      },
    ],
  },
  {
    id: 'relationship-friend-neglected',
    category: 'relationships',
    probabilityPerYear: 0.25,
    description: 'A close friend feels you have been distant lately.',
    choices: [
      {
        id: 'make_time',
        label: 'Plan a hangout',
        effects: [
          {
            type: 'relationship',
            relationshipChange: {
              relationshipType: 'friend',
              closenessDelta: 8,
              happinessDelta: 3,
            },
          },
          {type: 'money', amount: -200},
        ],
      },
      {
        id: 'stay_busy',
        label: 'Stay focused on work',
        effects: [
          {
            type: 'relationship',
            relationshipChange: {
              relationshipType: 'friend',
              closenessDelta: -10,
            },
          },
        ],
      },
    ],
  },
];

export function getLifeDecisionEvents(): LifeDecisionEvent[] {
  return lifeDecisionEvents;
}
