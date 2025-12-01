export function baseInflationRate(): number {
  const spike = Math.random() * 0.05;
  return 0.024 + spike;
}

export function applyInflation(base: number, rate: number): number {
  return Number((base * (1 + rate)).toFixed(2));
}
