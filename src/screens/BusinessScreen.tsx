import React, {useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {BUSINESS_TEMPLATES, createBusiness, canAffordBusiness, processBusinessTurn} from '../engine/business/businessEngine';
import {createIncomeFromBusiness} from '../engine/business/businessEngine';

export const BusinessScreen: React.FC = () => {
  const {businesses, cash, addBusiness, removeBusiness, addIncome, removeIncome, updateCash} = usePlayerStore();
  const [showTemplates, setShowTemplates] = useState(false);

  const handleStartBusiness = (templateId: string) => {
    if (!canAffordBusiness(templateId, cash)) {
      Alert.alert('Insufficient Funds', 'You cannot afford this business.');
      return;
    }

    const business = createBusiness(templateId);
    addBusiness(business);
    updateCash(-business.startupCost);
    
    // Add business income
    const income = createIncomeFromBusiness(business);
    addIncome(income);
    
    setShowTemplates(false);
    Alert.alert('Success', `You started ${business.name}!`);
  };

  const handleCloseBusiness = (businessId: string) => {
    Alert.alert(
      'Close Business',
      'Are you sure you want to close this business?',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Close',
          style: 'destructive',
          onPress: () => {
            removeBusiness(businessId);
            removeIncome(`business-${businessId}`);
          },
        },
      ]
    );
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Your Businesses</Text>
        {businesses.length === 0 ? (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No businesses owned</Text>
            <Text style={styles.emptySubtext}>Start a business to generate passive income</Text>
          </View>
        ) : (
          businesses.map((business) => {
            const {revenue, expenses, profit} = processBusinessTurn(business);
            return (
              <View key={business.id} style={styles.card}>
                <Text style={styles.businessTitle}>{business.name}</Text>
                <Text style={styles.industry}>{business.industry}</Text>
                
                <View style={styles.statsContainer}>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Revenue</Text>
                    <Text style={[styles.statValue, styles.positive]}>
                      ${revenue.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Expenses</Text>
                    <Text style={[styles.statValue, styles.negative]}>
                      ${expenses.toLocaleString()}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text style={styles.statLabel}>Profit</Text>
                    <Text style={[styles.statValue, profit >= 0 ? styles.positive : styles.negative]}>
                      ${profit.toLocaleString()}
                    </Text>
                  </View>
                </View>

                <View style={styles.row}>
                  <Text style={styles.subtext}>Employees: {business.employees}</Text>
                  <Text style={styles.subtext}>Risk: {(business.riskFactor * 100).toFixed(0)}%</Text>
                </View>

                <TouchableOpacity
                  style={styles.closeButton}
                  onPress={() => handleCloseBusiness(business.id)}>
                  <Text style={styles.closeButtonText}>Close Business</Text>
                </TouchableOpacity>
              </View>
            );
          })
        )}
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setShowTemplates(!showTemplates)}>
          <Text style={styles.toggleButtonText}>
            {showTemplates ? 'Hide' : 'Show'} Business Templates
          </Text>
        </TouchableOpacity>

        {showTemplates && (
          <>
            {BUSINESS_TEMPLATES.map((template) => {
              const affordable = canAffordBusiness(template.id, cash);
              return (
                <TouchableOpacity
                  key={template.id}
                  style={[styles.templateCard, !affordable && styles.disabledCard]}
                  onPress={() => handleStartBusiness(template.id)}
                  disabled={!affordable}>
                  <Text style={styles.templateTitle}>{template.name}</Text>
                  <Text style={styles.templateIndustry}>{template.industry}</Text>
                  
                  <View style={styles.templateRow}>
                    <View>
                      <Text style={styles.templateLabel}>Startup Cost</Text>
                      <Text style={styles.templateValue}>
                        ${template.startupCost.toLocaleString()}
                      </Text>
                    </View>
                    <View>
                      <Text style={styles.templateLabel}>Est. Revenue</Text>
                      <Text style={[styles.templateValue, styles.positive]}>
                        ${template.baseRevenue.toLocaleString()}/year
                      </Text>
                    </View>
                  </View>

                  {!affordable && (
                    <Text style={styles.insufficientFunds}>Insufficient funds</Text>
                  )}
                </TouchableOpacity>
              );
            })}
          </>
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
  businessTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  industry: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  positive: {
    color: '#4CAF50',
  },
  negative: {
    color: '#F44336',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  subtext: {
    fontSize: 12,
    color: '#757575',
  },
  closeButton: {
    marginTop: 8,
    padding: 12,
    backgroundColor: '#F44336',
    borderRadius: 8,
    alignItems: 'center',
  },
  closeButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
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
  toggleButton: {
    backgroundColor: '#2196F3',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  toggleButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
    fontSize: 16,
  },
  templateCard: {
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
  disabledCard: {
    opacity: 0.5,
  },
  templateTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 4,
  },
  templateIndustry: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 12,
  },
  templateRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  templateLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 4,
  },
  templateValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
  },
  insufficientFunds: {
    marginTop: 8,
    fontSize: 12,
    color: '#F44336',
    fontWeight: '600',
  },
});

