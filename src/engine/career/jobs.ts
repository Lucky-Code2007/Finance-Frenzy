import { Career, PlayerState } from '../types';

export interface InterviewResult {
  success: boolean;
  reason?: string;
  salaryOffer?: number;
}

export function meetsCareerRequirements(career: Career, state: PlayerState): boolean {
  const eduOk =
    career.requiredEducation === 'none' || state.educationLevel === career.requiredEducation;
  const skillsOk = Object.entries(career.requiredSkills || {}).every(
    ([skill, level]) => (state.skills as any)[skill] >= level
  );
  return eduOk && skillsOk;
}

export function runInterview(career: Career, state: PlayerState): InterviewResult {
  if (!meetsCareerRequirements(career, state)) {
    return { success: false, reason: 'Education/skill gap' };
  }
  const rng = Math.random();
  const difficulty = 0.35 + career.layoffRisk / 100;
  if (rng < difficulty) {
    return { success: false, reason: 'Interview nerves, try again after upskilling' };
  }
  const salaryOffer = Math.min(
    career.maxPay,
    career.basePay * (1 + state.skills.financialLiteracy / 200)
  );
  return { success: true, salaryOffer };
}
