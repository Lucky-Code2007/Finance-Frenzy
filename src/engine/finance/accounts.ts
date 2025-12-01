import { BankAccount } from '../types';

export function applyAnnualInterest(accounts: BankAccount[], currentYear: number): BankAccount[] {
  return accounts.map((acct) => {
    let balance = acct.balance;
    const annualRate = acct.apy / 100;
    balance = balance * (1 + annualRate);
    return { ...acct, balance: Number(balance.toFixed(2)) };
  });
}

export function withdraw(
  accounts: BankAccount[],
  accountId: string,
  amount: number,
  currentYear: number
): { accounts: BankAccount[]; penalty: number; success: boolean } {
  const updated = accounts.map((acct) => ({ ...acct }));
  const target = updated.find((a) => a.id === accountId);
  if (!target) return { accounts, penalty: 0, success: false };

  let penalty = 0;
  if (target.type === 'cd' && target.lockedUntilYear && currentYear < target.lockedUntilYear) {
    penalty = amount * 0.1;
  }
  const total = amount + penalty;
  if (target.balance < total) return { accounts, penalty: 0, success: false };
  target.balance -= total;
  return { accounts: updated, penalty, success: true };
}

export function deposit(
  accounts: BankAccount[],
  accountId: string,
  amount: number
): BankAccount[] {
  return accounts.map((acct) =>
    acct.id === accountId ? { ...acct, balance: acct.balance + amount } : acct
  );
}

export function transfer(
  accounts: BankAccount[],
  fromId: string,
  toId: string,
  amount: number,
  currentYear: number
): { accounts: BankAccount[]; penalty: number; success: boolean } {
  const withdrawal = withdraw(accounts, fromId, amount, currentYear);
  if (!withdrawal.success) return { accounts, penalty: 0, success: false };
  const deposited = deposit(withdrawal.accounts, toId, amount);
  return { accounts: deposited, penalty: withdrawal.penalty, success: true };
}
