import React from 'react';
import {View, StyleSheet, Text, ScrollView, Button} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {computeExpenses} from '../engine/expenses/computeExpenses';
import {computeInsurancePremiums} from '../engine/insurance/applyInsurancePremiums';

export const ExpensesScreen: React.FC = () => {
  const {age, budgetPlan, setBudgetPlan} = usePlayerStore();
  const {expenses, insurance} = useExpenseSummary();

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.heading}>Expenses Summary</Text>
      <Text style={styles.sub}>Annual: ${expenses.total.toFixed(0)} | Monthly: ${expenses.monthly.toFixed(0)}</Text>
      <View style={styles.card}>
        {Object.entries(expenses.categories).map(([cat, amount]) => (
          <View key={cat} style={styles.row}>
            <Text style={styles.label}>{cat.toUpperCase()}</Text>
            <Text style={styles.value}>${amount.toFixed(0)}</Text>
          </View>
        ))}
        <View style={styles.row}>
          <Text style={styles.label}>INSURANCE</Text>
          <Text style={styles.value}>${insurance.total.toFixed(0)}</Text>
        </View>
      </View>
      <Text style={styles.heading}>Insurance</Text>
      <View style={styles.card}>
        {Object.entries(insurance.breakdown).map(([cat, amount]) => (
          <View key={cat} style={styles.row}>
            <Text style={styles.label}>{cat.toUpperCase()}</Text>
            <Text style={styles.value}>${amount.toFixed(0)}</Text>
          </View>
        ))}
      </View>
      <Button title={budgetPlan ? 'Edit Budget' : 'Create Budget'} onPress={() => setBudgetPlan(budgetPlan || {housing: 30, food: 15, transport: 12, insurance: 12, entertainment: 8, savings: 10, investments: 8, debtPayments: 5, misc: 0})} />
      <Text style={styles.muted}>Budget required after age 18. Current age: {age}</Text>
    </ScrollView>
  );
};

function useExpenseSummary() {
  const state = usePlayerStore();
  const expenses = computeExpenses(state as any);
  const insurance = computeInsurancePremiums(state as any);
  return {expenses, insurance};
}

const styles = StyleSheet.create({
  container: {flex: 1, backgroundColor: '#f5f7fb'},
  content: {padding: 16, gap: 12},
  heading: {fontSize: 20, fontWeight: '700', color: '#111'},
  sub: {fontSize: 14, color: '#555'},
  card: {backgroundColor: '#fff', borderRadius: 12, padding: 14, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 8},
  row: {flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 6},
  label: {fontSize: 14, color: '#333'},
  value: {fontSize: 14, fontWeight: '700', color: '#000'},
  muted: {fontSize: 12, color: '#777', marginTop: 8},
});
