import React, {useState} from 'react';
import {View, Text, StyleSheet, ScrollView, TouchableOpacity} from 'react-native';
import {usePlayerStore} from '../state/playerStore';
import {CAREERS, getAvailableCareers, createIncomeFromCareer} from '../engine/career/careerEngine';

export const CareerScreen: React.FC = () => {
  const {career, age, addIncome, removeIncome, setCareer, incomeSources} = usePlayerStore();
  const [showAvailable, setShowAvailable] = useState(false);
  
  const availableCareers = getAvailableCareers(age);
  const currentCareerIncome = incomeSources.find((inc) => inc.id === `career-${career?.id}`);

  const handleApplyForJob = (selectedCareer: typeof CAREERS[0]) => {
    // Remove old career income if exists
    if (currentCareerIncome) {
      removeIncome(currentCareerIncome.id);
    }
    
    // Set new career
    setCareer(selectedCareer);
    
    // Add income from new career
    const income = createIncomeFromCareer(selectedCareer, 0);
    addIncome(income);
    
    setShowAvailable(false);
  };

  const handleQuitJob = () => {
    if (currentCareerIncome) {
      removeIncome(currentCareerIncome.id);
    }
    setCareer(undefined);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Current Career</Text>
        {career ? (
          <View style={styles.card}>
            <Text style={styles.careerTitle}>{career.title}</Text>
            <View style={styles.row}>
              <Text style={styles.label}>Pay Type:</Text>
              <Text style={styles.value}>{career.payType}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Base Pay:</Text>
              <Text style={styles.value}>
                ${career.basePay.toLocaleString()}
                {career.payType === 'hourly' ? '/year' : career.payType === 'per_job' ? '/job' : '/year'}
              </Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Max Pay:</Text>
              <Text style={styles.value}>${career.maxPay.toLocaleString()}/year</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Promotion Rate:</Text>
              <Text style={styles.value}>{(career.promotionRate * 100).toFixed(1)}%</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.label}>Layoff Risk:</Text>
              <Text style={styles.value}>{(career.layoffRisk * 100).toFixed(1)}%</Text>
            </View>
            {currentCareerIncome && (
              <View style={styles.row}>
                <Text style={styles.label}>Current Income:</Text>
                <Text style={[styles.value, styles.positive]}>
                  ${currentCareerIncome.amountPerTurn.toLocaleString()}/year
                </Text>
              </View>
            )}
            <TouchableOpacity style={styles.quitButton} onPress={handleQuitJob}>
              <Text style={styles.quitButtonText}>Quit Job</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.card}>
            <Text style={styles.emptyText}>No current career</Text>
            <Text style={styles.emptySubtext}>Apply for a job to start earning income</Text>
          </View>
        )}
      </View>

      <View style={styles.section}>
        <TouchableOpacity
          style={styles.toggleButton}
          onPress={() => setShowAvailable(!showAvailable)}>
          <Text style={styles.toggleButtonText}>
            {showAvailable ? 'Hide' : 'Show'} Available Careers
          </Text>
        </TouchableOpacity>

        {showAvailable && (
          <>
            {availableCareers.length === 0 ? (
              <View style={styles.card}>
                <Text style={styles.emptyText}>No careers available at your age</Text>
              </View>
            ) : (
              availableCareers.map((job) => (
                <TouchableOpacity
                  key={job.id}
                  style={styles.careerCard}
                  onPress={() => handleApplyForJob(job)}>
                  <Text style={styles.careerCardTitle}>{job.title}</Text>
                  <View style={styles.row}>
                    <Text style={styles.subtext}>
                      {job.educationLevel || 'No education required'}
                    </Text>
                    <Text style={styles.careerCardPay}>
                      ${job.basePay.toLocaleString()}
                      {job.payType === 'hourly' ? '/year' : job.payType === 'per_job' ? '/job' : '/year'}
                    </Text>
                  </View>
                  <Text style={styles.subtext}>Max: ${job.maxPay.toLocaleString()}/year</Text>
                </TouchableOpacity>
              ))
            )}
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
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  careerTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    color: '#757575',
  },
  value: {
    fontSize: 14,
    fontWeight: '600',
    color: '#212121',
  },
  positive: {
    color: '#4CAF50',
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
  quitButton: {
    marginTop: 16,
    padding: 12,
    backgroundColor: '#F44336',
    borderRadius: 8,
    alignItems: 'center',
  },
  quitButtonText: {
    color: '#FFFFFF',
    fontWeight: '600',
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
  careerCard: {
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
  careerCardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  careerCardPay: {
    fontSize: 14,
    fontWeight: '600',
    color: '#4CAF50',
  },
});

