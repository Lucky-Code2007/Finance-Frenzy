import React, {useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert, Modal} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {Investment} from '../types';
import {getStockPrice} from '../backend/getStockPrice';
import {InfoIcon} from '../components/InfoIcon';
import {EDUCATIONAL_CONTENT} from '../data/educationalContent';

export const AssetsScreen: React.FC = () => {
  const {investments, cash, addInvestment, updateCash} = usePlayerStore();
  const [showAddInvestment, setShowAddInvestment] = useState(false);
  const [investmentType, setInvestmentType] = useState<'stock' | 'index' | 'bond'>('stock');
  const [ticker, setTicker] = useState('');
  const [amount, setAmount] = useState('');

  const handleAddInvestment = async () => {
    const investAmount = parseFloat(amount);
    if (!investAmount || investAmount <= 0) {
      Alert.alert('Error', 'Please enter a valid amount');
      return;
    }
    if (investAmount > cash) {
      Alert.alert('Insufficient Funds', 'You do not have enough cash for this investment');
      return;
    }

    try {
      let price = 100;
      if (investmentType === 'stock' || investmentType === 'index') {
        if (!ticker) {
          Alert.alert('Error', 'Please enter a ticker symbol');
          return;
        }
        const stockData = await getStockPrice(ticker);
        price = stockData.price;
      }

      const shares = investAmount / price;
      const investment: Investment = {
        id: `inv-${Date.now()}`,
        ticker: investmentType !== 'bond' ? ticker.toUpperCase() : undefined,
        type: investmentType,
        amountInvested: investAmount,
        currentValue: investAmount,
        expectedReturnRate: investmentType === 'bond' ? 4 : investmentType === 'index' ? 8 : 10,
        volatility: investmentType === 'bond' ? 0.02 : investmentType === 'index' ? 0.15 : 0.25,
        shares,
        purchasePrice: price,
      };

      addInvestment(investment);
      updateCash(-investAmount);
      setShowAddInvestment(false);
      setTicker('');
      setAmount('');
      Alert.alert('Success', `Invested $${investAmount.toLocaleString()} in ${ticker || 'bond'}`);
    } catch (error) {
      Alert.alert('Error', 'Failed to add investment. Please try again.');
    }
  };

  const formatMoney = (amount: number): string => {
    return `$${Math.abs(amount).toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}`;
  };

  const totalInvestmentValue = investments.reduce((sum, inv) => sum + inv.currentValue, 0);
  const totalInvested = investments.reduce((sum, inv) => sum + inv.amountInvested, 0);
  const totalGainLoss = totalInvestmentValue - totalInvested;

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Assets Overview</Text>
          <InfoIcon
            title={EDUCATIONAL_CONTENT.netWorth.title}
            content={EDUCATIONAL_CONTENT.netWorth.content}
          />
        </View>
        <View style={styles.card}>
          <View style={styles.row}>
            <Text style={styles.label}>Cash</Text>
            <Text style={[styles.value, styles.positive]}>{formatMoney(cash)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.label}>Investments</Text>
            <Text style={styles.value}>{formatMoney(totalInvestmentValue)}</Text>
          </View>
          <View style={[styles.row, styles.totalRow]}>
            <Text style={styles.totalLabel}>Total Assets</Text>
            <Text style={styles.totalValue}>
              {formatMoney(cash + totalInvestmentValue)}
            </Text>
          </View>
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.titleRow}>
          <Text style={styles.sectionTitle}>Investments</Text>
          <InfoIcon
            title={EDUCATIONAL_CONTENT.investingBasics.title}
            content={EDUCATIONAL_CONTENT.investingBasics.content}
          />
        </View>
        <TouchableOpacity
          style={styles.addButton}
          onPress={() => setShowAddInvestment(true)}>
          <Text style={styles.addButtonText}>+ Add Investment</Text>
        </TouchableOpacity>
        {investments.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No investments</Text>
            <Text style={styles.emptySubtext}>Start investing to grow your wealth</Text>
          </View>
        ) : (
          <>
            <View style={styles.card}>
              <View style={styles.row}>
                <Text style={styles.label}>Total Invested</Text>
                <Text style={styles.value}>{formatMoney(totalInvested)}</Text>
              </View>
              <View style={styles.row}>
                <Text style={styles.label}>Current Value</Text>
                <Text style={styles.value}>{formatMoney(totalInvestmentValue)}</Text>
              </View>
              <View style={[styles.row, styles.totalRow]}>
                <Text style={styles.totalLabel}>Gain/Loss</Text>
                <Text style={[styles.totalValue, totalGainLoss >= 0 ? styles.positive : styles.negative]}>
                  {formatMoney(totalGainLoss)} ({(totalGainLoss / totalInvested * 100).toFixed(2)}%)
                </Text>
              </View>
            </View>

            {investments.map((investment) => {
              const gainLoss = investment.currentValue - investment.amountInvested;
              const gainLossPercent = (gainLoss / investment.amountInvested) * 100;
              
              return (
                <View key={investment.id} style={styles.card}>
                  <View style={styles.row}>
                    <Text style={styles.investmentTitle}>
                      {investment.ticker || investment.type}
                    </Text>
                    <Text style={[styles.value, gainLoss >= 0 ? styles.positive : styles.negative]}>
                      {formatMoney(investment.currentValue)}
                    </Text>
                  </View>
                  <Text style={styles.subtext}>
                    {investment.type.charAt(0).toUpperCase() + investment.type.slice(1)}
                    {investment.shares && ` • ${investment.shares.toFixed(2)} shares`}
                  </Text>
                  <View style={styles.row}>
                    <Text style={styles.subtext}>
                      Invested: {formatMoney(investment.amountInvested)}
                    </Text>
                    <Text style={[styles.subtext, gainLoss >= 0 ? styles.positive : styles.negative]}>
                      {gainLoss >= 0 ? '+' : ''}{gainLossPercent.toFixed(2)}%
                    </Text>
                  </View>
                </View>
              );
            })}
          </>
        )}
      </View>

      <Modal
        visible={showAddInvestment}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddInvestment(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Investment</Text>
            
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Investment Type</Text>
              <View style={styles.typeButtons}>
                <TouchableOpacity
                  style={[styles.typeButton, investmentType === 'stock' && styles.typeButtonActive]}
                  onPress={() => setInvestmentType('stock')}>
                  <Text style={[styles.typeButtonText, investmentType === 'stock' && styles.typeButtonTextActive]}>
                    Stock
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeButton, investmentType === 'index' && styles.typeButtonActive]}
                  onPress={() => setInvestmentType('index')}>
                  <Text style={[styles.typeButtonText, investmentType === 'index' && styles.typeButtonTextActive]}>
                    Index Fund
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.typeButton, investmentType === 'bond' && styles.typeButtonActive]}
                  onPress={() => setInvestmentType('bond')}>
                  <Text style={[styles.typeButtonText, investmentType === 'bond' && styles.typeButtonTextActive]}>
                    Bond
                  </Text>
                </TouchableOpacity>
              </View>
            </View>

            {(investmentType === 'stock' || investmentType === 'index') && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Ticker Symbol</Text>
                <TextInput
                  style={styles.input}
                  value={ticker}
                  onChangeText={setTicker}
                  placeholder="e.g., AAPL, SPY"
                  autoCapitalize="characters"
                />
              </View>
            )}

            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Amount to Invest</Text>
              <TextInput
                style={styles.input}
                value={amount}
                onChangeText={setAmount}
                placeholder="Enter amount"
                keyboardType="numeric"
              />
              <Text style={styles.inputHint}>Available: ${cash.toLocaleString()}</Text>
            </View>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => {
                  setShowAddInvestment(false);
                  setTicker('');
                  setAmount('');
                }}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.confirmButton]}
                onPress={handleAddInvestment}>
                <Text style={styles.confirmButtonText}>Invest</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    marginBottom: 8,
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
    color: '#212121',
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
  investmentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  subtext: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  emptyText: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9E9E9E',
    textAlign: 'center',
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  addButton: {
    backgroundColor: '#4CAF50',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    width: '100%',
    maxWidth: 400,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 20,
  },
  inputGroup: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#FFFFFF',
  },
  inputHint: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  typeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  typeButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    alignItems: 'center',
  },
  typeButtonActive: {
    backgroundColor: '#2196F3',
    borderColor: '#2196F3',
  },
  typeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  typeButtonTextActive: {
    color: '#FFFFFF',
  },
  modalButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 8,
  },
  modalButton: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#E0E0E0',
  },
  cancelButtonText: {
    color: '#212121',
    fontSize: 16,
    fontWeight: '600',
  },
  confirmButton: {
    backgroundColor: '#4CAF50',
  },
  confirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

