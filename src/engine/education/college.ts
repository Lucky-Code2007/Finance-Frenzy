import { EducationLevel, PlayerState, StudentLoan } from '../types';

export interface Program {
  id: EducationLevel;
  name: string;
  tuitionPerYear: number;
  durationYears: number;
  loanType?: 'federal' | 'private';
}

export const programs: Program[] = [
  { id: 'high_school', name: 'Finish High School', tuitionPerYear: 0, durationYears: 2 },
  { id: 'trade_school', name: 'Trade School', tuitionPerYear: 8000, durationYears: 2, loanType: 'federal' },
  { id: 'some_college', name: 'Community College', tuitionPerYear: 6000, durationYears: 2, loanType: 'federal' },
  { id: 'bachelors', name: 'University (BA/BS)', tuitionPerYear: 14000, durationYears: 4, loanType: 'federal' },
  { id: 'masters', name: 'Graduate School', tuitionPerYear: 16000, durationYears: 2, loanType: 'private' },
];

export function startProgram(state: PlayerState, program: Program): PlayerState {
  const tuition = program.tuitionPerYear * program.durationYears;
  const newLoan: StudentLoan = {
    id: `student-${Date.now()}`,
    principal: tuition,
    apr: program.loanType === 'private' ? 8 : 4,
    accruedInterest: 0,
    inSchool: true,
    minimumPayment: 200,
  };
  return {
    ...state,
    educationLevel: program.id,
    money: Math.max(0, state.money - Math.min(state.money, tuition / 4)),
    debts: [
      ...state.debts,
      {
        id: newLoan.id,
        type: 'student',
        principal: newLoan.principal,
        apr: newLoan.apr,
        accruedInterest: 0,
        remainingPrincipal: newLoan.principal,
        minimumPayment: newLoan.minimumPayment,
        termYears: 10,
        startYear: state.age,
      },
    ],
  };
}
