export interface TaxBracket {
  upTo: number;
  rate: number;
}

const brackets: TaxBracket[] = [
  { upTo: 11000, rate: 0.1 },
  { upTo: 44725, rate: 0.12 },
  { upTo: 95375, rate: 0.22 },
  { upTo: 182100, rate: 0.24 },
  { upTo: 231250, rate: 0.32 },
  { upTo: 578125, rate: 0.35 },
];

const topRate = 0.37;

export function computeTaxes(taxableIncome: number): { tax: number; effectiveRate: number } {
  let remaining = taxableIncome;
  let tax = 0;
  let lastCap = 0;

  for (const bracket of brackets) {
    if (remaining <= 0) break;
    const amount = Math.min(bracket.upTo - lastCap, remaining);
    tax += amount * bracket.rate;
    remaining -= amount;
    lastCap = bracket.upTo;
  }

  if (remaining > 0) {
    tax += remaining * topRate;
  }

  const effectiveRate = taxableIncome > 0 ? tax / taxableIncome : 0;
  return { tax: Number(tax.toFixed(2)), effectiveRate: Number((effectiveRate * 100).toFixed(2)) };
}
