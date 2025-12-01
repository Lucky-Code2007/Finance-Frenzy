import React from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {calculateTotalIncome, calculateTotalExpenses, calculateDebtPayments} from '../engine/finance/financeEngine';
import {InfoIcon} from '../components/InfoIcon';
import {EDUCATIONAL_CONTENT} from '../data/educationalContent';

export const FinancialsScreen: React.FC = () => {
  const state = usePlayerStore();
  const {buyStockAction, sellStockAction} = usePlayerStore((store) => ({
    buyStockAction: store.buyStockAction,
    sellStockAction: store.sellStockAction,
  }));
  const totalIncome = calculateTotalIncome(state);
  const totalExpenses = calculateTotalExpenses(state);
  const debtPayments = calculateDebtPayments(state);
  const netCashFlow = totalIncome - totalExpenses - debtPayments;

  const formatMoney = (amount: number): string => {
    return `$${Math.abs(amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  };

  const handleQuickBuy = async (ticker: string) => {
    await buyStockAction(ticker, 500);
  };

  const handleSellHalf = async (ticker: string) => {
    const position = state.investmentPositions.find((pos) => pos.ticker === ticker);
    if (!position) {
      return;
    }
    const sharesToSell = Math.max(1, Math.floor(position.shares / 2));
    await sellStockAction(ticker, sharesToSell);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Cash Flow</Text>
          <InfoIcon
            title={EDUCATIONAL_CONTENT.budgetRule.title}
            content={EDUCATIONAL_CONTENT.budgetRule.content}
          />
        </View>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Total Income</Text>
            <Text style={[styles.value, styles.positive]}>{formatMoney(totalIncome)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Total Expenses</Text>
            <Text style={[styles.value, styles.negative]}>{formatMoney(totalExpenses)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Debt Payments</Text>
            <Text style={[styles.value, styles.negative]}>{formatMoney(debtPayments)}</Text>
          </View>
          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.totalLabel}>Net Cash Flow</Text>
            <Text style={[styles.totalValue, netCashFlow >= 0 ? styles.positive : styles.negative]}>
              {formatMoney(netCashFlow)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Stock Investing</Text>
          <InfoIcon title={EDUCATIONAL_CONTENT.investingBasics.title} content={EDUCATIONAL_CONTENT.investingBasics.content} />
        </View>
        {state.stockUniverse.slice(0, 3).map((stock) => (
          <View key={stock.ticker} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.label}>{stock.ticker} • {stock.name}</Text>
              <Text style={styles.value}>{formatMoney(stock.price)}</Text>
            </View>
            <View style={styles.actionRow}>
              <TouchableOpacity style={styles.buyButton} onPress={() => handleQuickBuy(stock.ticker)}>
                <Text style={styles.actionText}>Buy $500</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
        <Text style={[styles.sectionTitle, {fontSize: 16}]}>Portfolio</Text>
        {state.investmentPositions.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No stock positions yet</Text>
          </View>
        ) : (
          state.investmentPositions.map((position) => (
            <View key={position.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>{position.ticker}</Text>
                <Text style={styles.value}>{position.shares} shares</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.subtext}>Value: {formatMoney(position.currentEstimatedValue)}</Text>
                <Text style={styles.subtext}>Risk: {position.riskLevel}</Text>
              </View>
              <View style={styles.actionRow}>
                <TouchableOpacity style={styles.sellButton} onPress={() => handleSellHalf(position.ticker)}>
                  <Text style={styles.sellText}>Sell Half</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Income Sources</Text>
        {state.incomeSources.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No income sources</Text>
          </View>
        ) : (
          state.incomeSources.map((income) => (
            <View key={income.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>{income.name || income.type}</Text>
                <Text style={styles.value}>{formatMoney(income.amountPerTurn)}</Text>
              </View>
              <Text style={styles.subtext}>{income.type}</Text>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Expenses</Text>
        {state.expenses.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No expenses</Text>
          </View>
        ) : (
          state.expenses.map((expense) => {
            const annualAmount = expense.frequency === 'monthly' ? expense.amount * 12 : expense.amount;
            return (
              <View key={expense.id} style={styles.card}>
                <View style={styles.row}>
                  <Text style={styles.label}>{expense.name}</Text>
                  <Text style={[styles.value, styles.negative]}>{formatMoney(annualAmount)}</Text>
                </View>
                <Text style={styles.subtext}>{expense.category} • {expense.frequency}</Text>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Debts</Text>
          <InfoIcon
            title={EDUCATIONAL_CONTENT.apr.title}
            content={EDUCATIONAL_CONTENT.apr.content}
          />
        </View>
        {state.debts.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No debts</Text>
          </View>
        ) : (
          state.debts.map((debt) => (
            <View key={debt.id} style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>{debt.name}</Text>
                <Text style={[styles.value, styles.negative]}>{formatMoney(debt.principal)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.subtext}>APR: {debt.apr}%</Text>
                <Text style={styles.subtext}>Min Payment: {formatMoney(debt.minimumPayment)}</Text>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  section: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  totalRow: {
    marginTop: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#E0E0E0',
  },
  label: {
    fontSize: 16,
    color: '#212121',
    fontWeight: '500',
  },
  value: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  totalLabel: {
    fontSize: 18,
    color: '#212121',
    fontWeight: 'bold',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  subtext: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    padding: 16,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  actionRow: {
    flexDirection: 'row',
    marginTop: 8,
  },
  buyButton: {
    backgroundColor: '#E91E63',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginRight: 8,
  },
  actionText: {
    color: '#FFFFFF',
    fontWeight: '600',
  },
  sellButton: {
    backgroundColor: '#FFEBEE',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 12,
    marginRight: 8,
  },
  sellText: {
    color: '#C62828',
    fontWeight: '600',
  },
});
