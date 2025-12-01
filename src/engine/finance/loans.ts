import { Loan } from '../types';

export interface LoanAccrualResult {
  loans: Loan[];
  totalInterest: number;
  missedPaymentPenalty: number;
}

export function accrueLoanInterest(loans: Loan[]): LoanAccrualResult {
  let totalInterest = 0;
  let missedPaymentPenalty = 0;
  const updated = loans.map((loan) => {
    const interest = loan.remainingPrincipal * (loan.apr / 100);
    totalInterest += interest;
    const newAccrued = loan.accruedInterest + interest;
    return { ...loan, accruedInterest: newAccrued };
  });
  return { loans: updated, totalInterest, missedPaymentPenalty };
}

export function applyLoanPayment(loans: Loan[], payment: number): { loans: Loan[]; leftover: number } {
  let remainingPayment = payment;
  const updated = loans.map((loan) => {
    if (remainingPayment <= 0) return loan;
    let accrued = loan.accruedInterest;
    if (accrued > 0) {
      const payInterest = Math.min(accrued, remainingPayment);
      accrued -= payInterest;
      remainingPayment -= payInterest;
    }
    let principal = loan.remainingPrincipal;
    if (remainingPayment > 0) {
      const payPrincipal = Math.min(principal, remainingPayment);
      principal -= payPrincipal;
      remainingPayment -= payPrincipal;
    }
    return { ...loan, accruedInterest: accrued, remainingPrincipal: principal };
  });
  return { loans: updated, leftover: remainingPayment };
}

export function addLoan(loans: Loan[], newLoan: Loan): Loan[] {
  return [...loans, newLoan];
}
