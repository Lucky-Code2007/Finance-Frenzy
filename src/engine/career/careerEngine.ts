import {Career, IncomeSource} from '../../types';

export const CAREERS: Career[] = [
  {
    id: 'electrician',
    title: 'Electrician',
    payType: 'per_job',
    basePay: 500,
    maxPay: 1500,
    promotionRate: 0.15,
    layoffRisk: 0.05,
    requiredSkills: ['technical'],
    educationLevel: 'high_school',
  },
  {
    id: 'accountant',
    title: 'Accountant',
    payType: 'salary',
    basePay: 50000,
    maxPay: 90000,
    promotionRate: 0.20,
    layoffRisk: 0.08,
    requiredSkills: ['analytical', 'math'],
    educationLevel: 'bachelors',
  },
  {
    id: 'software_engineer',
    title: 'Software Engineer',
    payType: 'salary',
    basePay: 80000,
    maxPay: 180000,
    promotionRate: 0.25,
    layoffRisk: 0.10,
    requiredSkills: ['technical', 'analytical'],
    educationLevel: 'bachelors',
  },
  {
    id: 'nurse',
    title: 'Nurse',
    payType: 'salary',
    basePay: 60000,
    maxPay: 100000,
    promotionRate: 0.18,
    layoffRisk: 0.03,
    requiredSkills: ['medical'],
    educationLevel: 'associates',
  },
  {
    id: 'plumber',
    title: 'Plumber',
    payType: 'per_job',
    basePay: 400,
    maxPay: 1200,
    promotionRate: 0.12,
    layoffRisk: 0.06,
    requiredSkills: ['technical'],
    educationLevel: 'high_school',
  },
  {
    id: 'teacher',
    title: 'Teacher',
    payType: 'salary',
    basePay: 45000,
    maxPay: 75000,
    promotionRate: 0.10,
    layoffRisk: 0.05,
    requiredSkills: ['communication'],
    educationLevel: 'bachelors',
  },
  {
    id: 'cashier',
    title: 'Cashier',
    payType: 'hourly',
    basePay: 15 * 2080, // $15/hour * 2080 hours/year
    maxPay: 20 * 2080,
    promotionRate: 0.05,
    layoffRisk: 0.15,
    requiredSkills: [],
    educationLevel: 'none',
  },
  {
    id: 'doctor',
    title: 'Doctor',
    payType: 'salary',
    basePay: 200000,
    maxPay: 400000,
    promotionRate: 0.15,
    layoffRisk: 0.02,
    requiredSkills: ['medical', 'analytical'],
    educationLevel: 'phd',
  },
];

export function getCareerById(id: string): Career | undefined {
  return CAREERS.find((career) => career.id === id);
}

export function getAvailableCareers(age: number, educationLevel?: string): Career[] {
  return CAREERS.filter((career) => {
    // Age restrictions
    if (age < 16) return false;
    if (career.educationLevel === 'phd' && age < 28) return false;
    if (career.educationLevel === 'masters' && age < 24) return false;
    if (career.educationLevel === 'bachelors' && age < 22) return false;
    if (career.educationLevel === 'associates' && age < 20) return false;
    
    // Education requirements (simplified)
    if (educationLevel && career.educationLevel) {
      const levels = ['none', 'high_school', 'associates', 'bachelors', 'masters', 'phd'];
      const playerLevel = levels.indexOf(educationLevel);
      const requiredLevel = levels.indexOf(career.educationLevel);
      if (playerLevel < requiredLevel) return false;
    }
    
    return true;
  });
}

export function calculateCareerIncome(career: Career, yearsExperience: number = 0): number {
  let income = career.basePay;
  
  // Calculate progression based on years of experience
  const maxIncrease = career.maxPay - career.basePay;
  const experienceMultiplier = Math.min(yearsExperience / 10, 1); // Max out at 10 years
  income += maxIncrease * experienceMultiplier;
  
  // For per_job types, return average per year (assuming 2 jobs per month)
  if (career.payType === 'per_job') {
    return income * 24; // 24 jobs per year
  }
  
  // For hourly, it's already annual
  return income;
}

export function checkPromotion(career: Career): boolean {
  return Math.random() < career.promotionRate;
}

export function checkLayoff(career: Career): boolean {
  return Math.random() < career.layoffRisk;
}

export function createIncomeFromCareer(career: Career, yearsExperience: number = 0): IncomeSource {
  const annualIncome = calculateCareerIncome(career, yearsExperience);
  
  return {
    id: `career-${career.id}`,
    type: career.payType === 'salary' ? 'salary' : career.payType === 'hourly' ? 'hourly' : 'gig',
    amountPerTurn: annualIncome,
    volatility: 0.05, // 5% volatility
    name: career.title,
  };
}

