import {create} from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Alert} from 'react-native';
import {
  PlayerState,
  LifeEvent,
  IncomeSource,
  Expense,
  Debt,
  Investment,
  Career,
  Business,
  PendingLifeDecision,
  RelationshipActionType,
  RiskLevel,
} from '../types';
import {calculateNetWorth, processTurn} from '../engine/finance/financeEngine';
import {selectRandomEvent} from '../engine/events/eventEngine';
import {applyEventChoice, instantiateLifeEvents, triggerYearlyEvents} from '../engine/events/lifeDecisionEngine';
import {updateInvestmentsForYear, buyStock, sellStock, getDefaultStockUniverse} from '../engine/investments/stockEngine';
import {createDefaultRelationships, relationshipAction as relationshipActionEngine} from '../engine/relationships/relationshipEngine';

interface PlayerStore extends PlayerState {
  // Actions
  ageUp: () => void;
  addIncome: (income: IncomeSource) => void;
  removeIncome: (id: string) => void;
  addExpense: (expense: Expense) => void;
  removeExpense: (id: string) => void;
  addDebt: (debt: Debt) => void;
  removeDebt: (id: string) => void;
  addInvestment: (investment: Investment) => void;
  removeInvestment: (id: string) => void;
  setCareer: (career: Career | undefined) => void;
  addBusiness: (business: Business) => void;
  removeBusiness: (id: string) => void;
  updateCash: (amount: number) => void;
  updateHealth: (amount: number) => void;
  updateHappiness: (amount: number) => void;
  updateCreditScore: (amount: number) => void;
  addLifeEvent: (event: LifeEvent) => void;
  resolveLifeDecision: (instanceId: string, choiceId: string) => Promise<void>;
  relationshipAction: (relationshipId: string, action: RelationshipActionType) => void;
  buyStockAction: (ticker: string, amount: number, riskOverride?: RiskLevel) => Promise<void>;
  sellStockAction: (ticker: string, shares: number) => Promise<void>;
  refreshStockUniverse: () => Promise<void>;
  resetGame: () => void;
  loadGame: () => Promise<void>;
  saveGame: () => Promise<void>;
  setBudgetPlan: (plan: any) => void;
  requireBudgetFlag: () => void;
}

const initialState: PlayerState = {
  age: 18,
  cash: 1000,
  netWorth: 1000,
  health: 100,
  happiness: 75,
  creditScore: 650,
  incomeSources: [],
  expenses: [],
  debts: [],
  investments: [],
  businesses: [],
  lifeEvents: [],
  investmentPositions: [],
  investmentTransactions: [],
  stockUniverse: [],
  relationships: createDefaultRelationships(),
  relationshipLog: [],
  currentPartnerId: 'romantic-1',
  flags: {},
  pendingLifeDecisions: [],
  year: 2024,
  budgetPlan: null,
};

export const usePlayerStore = create<PlayerStore>((set, get) => ({
  ...initialState,

  ageUp: () => {
    const state = get();
    if (state.pendingLifeDecisions.length > 0) {
      return;
    }
    if (state.age >= 18 && !state.budgetPlan) {
      Alert.alert(
        'Set your budget',
        "You're now responsible for your finances. Create your annual budget before continuing.",
      );
      return;
    }

    const newAge = state.age + 1;
    const newYear = state.year + 1;

    const turnResult = processTurn(state);
    const randomEvent = selectRandomEvent(newAge, state);

    const baseCash = turnResult.cash + (randomEvent.effect.money || 0);
    const newHealth = Math.max(0, Math.min(100, state.health + (randomEvent.effect.health || 0)));
    const newHappiness = Math.max(0, Math.min(100, state.happiness + (randomEvent.effect.happiness || 0)));
    const newCreditScore = Math.max(300, Math.min(850, state.creditScore + (randomEvent.effect.creditScore || 0)));

    const investmentState = updateInvestmentsForYear({
      ...state,
      year: newYear,
      investmentPositions: state.investmentPositions,
    });
    const triggeredEvents = instantiateLifeEvents(
      triggerYearlyEvents({
        ...state,
        age: newAge,
        year: newYear,
        cash: baseCash,
        health: newHealth,
        happiness: newHappiness,
        creditScore: newCreditScore,
        investmentPositions: investmentState.investmentPositions,
      }),
    );

    const updatedInvestments = turnResult.investments;
    const updatedDebts = turnResult.debts;

    const newNetWorth = calculateNetWorth({
      ...state,
      cash: baseCash,
      investments: updatedInvestments,
      debts: updatedDebts,
      age: newAge,
    });

    const lifeEvent: LifeEvent = {
      id: `event-${Date.now()}`,
      eventId: randomEvent.id,
      title: randomEvent.title,
      description: randomEvent.description,
      age: newAge,
      timestamp: Date.now(),
      categories: randomEvent.categories,
      effects: randomEvent.effect,
    };

    set({
      age: newAge,
      year: newYear,
      cash: baseCash,
      netWorth: newNetWorth,
      health: newHealth,
      happiness: newHappiness,
      creditScore: newCreditScore,
      investments: updatedInvestments,
      debts: updatedDebts,
      investmentPositions: investmentState.investmentPositions,
      pendingLifeDecisions: [...state.pendingLifeDecisions, ...triggeredEvents],
      lifeEvents: [lifeEvent, ...state.lifeEvents].slice(0, 100),
    });

    get().saveGame();
  },

  addIncome: (income) =>
    set((state) => ({
      incomeSources: [...state.incomeSources, income],
    })),

  removeIncome: (id) =>
    set((state) => ({
      incomeSources: state.incomeSources.filter((inc) => inc.id !== id),
    })),

  addExpense: (expense) =>
    set((state) => ({
      expenses: [...state.expenses, expense],
    })),

  removeExpense: (id) =>
    set((state) => ({
      expenses: state.expenses.filter((exp) => exp.id !== id),
    })),

  addDebt: (debt) =>
    set((state) => {
      const newDebts = [...state.debts, debt];
      return {
        debts: newDebts,
        netWorth: calculateNetWorth({...state, debts: newDebts}),
      };
    }),

  removeDebt: (id) =>
    set((state) => {
      const newDebts = state.debts.filter((d) => d.id !== id);
      return {
        debts: newDebts,
        netWorth: calculateNetWorth({...state, debts: newDebts}),
      };
    }),

  addInvestment: (investment) =>
    set((state) => {
      const newInvestments = [...state.investments, investment];
      return {
        investments: newInvestments,
        netWorth: calculateNetWorth({...state, investments: newInvestments}),
      };
    }),

  removeInvestment: (id) =>
    set((state) => {
      const newInvestments = state.investments.filter((inv) => inv.id !== id);
      return {
        investments: newInvestments,
        netWorth: calculateNetWorth({...state, investments: newInvestments}),
      };
    }),

  setCareer: (career) =>
    set(() => ({
      career,
    })),

  addBusiness: (business) =>
    set((state) => ({
      businesses: [...state.businesses, business],
    })),

  removeBusiness: (id) =>
    set((state) => ({
      businesses: state.businesses.filter((b) => b.id !== id),
    })),

  updateCash: (amount) =>
    set((state) => {
      const newCash = Math.max(0, state.cash + amount);
      return {
        cash: newCash,
        netWorth: calculateNetWorth({...state, cash: newCash}),
      };
    }),

  updateHealth: (amount) =>
    set((state) => ({
      health: Math.max(0, Math.min(100, state.health + amount)),
    })),

  updateHappiness: (amount) =>
    set((state) => ({
      happiness: Math.max(0, Math.min(100, state.happiness + amount)),
    })),

  updateCreditScore: (amount) =>
    set((state) => ({
      creditScore: Math.max(300, Math.min(850, state.creditScore + amount)),
    })),

  setBudgetPlan: (plan) =>
    set(() => ({
      budgetPlan: plan,
    })),

  addLifeEvent: (event) =>
    set((state) => ({
      lifeEvents: [event, ...state.lifeEvents].slice(0, 100),
    })),

  resolveLifeDecision: async (instanceId, choiceId) => {
    const state = get();
    const decision = state.pendingLifeDecisions.find((pending) => pending.instanceId === instanceId);
    if (!decision) {
      return;
    }
    const result = await applyEventChoice(state, decision, choiceId);

    set((current) => {
      const remaining = current.pendingLifeDecisions.filter((pending) => pending.instanceId !== instanceId);
      const updatedLifeEvents = result.lifeEventLog ? [result.lifeEventLog, ...current.lifeEvents].slice(0, 100) : current.lifeEvents;
      return {
        ...current,
        ...result.patch,
        pendingLifeDecisions: remaining,
        lifeEvents: updatedLifeEvents,
      };
    });

    get().saveGame();
  },

  relationshipAction: (relationshipId, action) =>
    set((state) => {
      const {patch, log} = relationshipActionEngine(state, relationshipId, action);
      const lifeEvents = log ? [log, ...state.lifeEvents].slice(0, 100) : state.lifeEvents;
      const relationshipLog = log ? [log, ...state.relationshipLog].slice(0, 100) : state.relationshipLog;
      return {
        ...state,
        ...patch,
        lifeEvents,
        relationshipLog,
      };
    }),

  buyStockAction: async (ticker, amount, riskOverride) => {
    const newState = await buyStock(get(), ticker, amount, riskOverride);
    set({
      cash: newState.cash,
      investmentPositions: newState.investmentPositions,
      investmentTransactions: newState.investmentTransactions,
    });
    get().saveGame();
  },

  sellStockAction: async (ticker, shares) => {
    const newState = await sellStock(get(), ticker, shares);
    set({
      cash: newState.cash,
      investmentPositions: newState.investmentPositions,
      investmentTransactions: newState.investmentTransactions,
    });
    get().saveGame();
  },

  refreshStockUniverse: async () => {
    try {
      const stocks = await getDefaultStockUniverse();
      set({
        stockUniverse: stocks,
      });
    } catch (error) {
      console.error('Failed to refresh stock universe:', error);
    }
  },

  resetGame: () => {
    set({
      ...initialState,
      relationships: createDefaultRelationships(),
      pendingLifeDecisions: [],
      flags: {},
    });
    AsyncStorage.removeItem('playerState');
  },

  loadGame: async () => {
    try {
      const saved = await AsyncStorage.getItem('playerState');
      if (saved) {
        const parsed = JSON.parse(saved);
        set({
          ...initialState,
          ...parsed,
          relationships: parsed.relationships || createDefaultRelationships(),
          flags: parsed.flags || {},
          pendingLifeDecisions: parsed.pendingLifeDecisions || [],
          stockUniverse: parsed.stockUniverse || initialState.stockUniverse,
        });
      }
      await get().refreshStockUniverse();
    } catch (error) {
      console.error('Failed to load game:', error);
    }
  },

  saveGame: async () => {
    try {
      const state = get();
      const {
        ageUp,
        addIncome,
        removeIncome,
        addExpense,
        removeExpense,
        addDebt,
        removeDebt,
        addInvestment,
        removeInvestment,
        setCareer,
        addBusiness,
        removeBusiness,
        updateCash,
        updateHealth,
        updateHappiness,
        updateCreditScore,
        addLifeEvent,
        resolveLifeDecision,
        relationshipAction,
        buyStockAction,
        sellStockAction,
        refreshStockUniverse,
        resetGame,
        loadGame,
        saveGame,
        ...saveableState
      } = state;
      await AsyncStorage.setItem('playerState', JSON.stringify(saveableState));
    } catch (error) {
      console.error('Failed to save game:', error);
    }
  },
}));
