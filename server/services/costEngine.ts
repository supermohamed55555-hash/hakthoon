import { getDb } from '../db/database.js';

export interface PricingRuleRow {
  category_slug: string;
  base_setup_fee_egp: number;
  machine_hour_rate_egp: number;
  material_multiplier: number;
  finishing_fee_egp: number;
}

export interface CostEstimateInput {
  category: '3d-printing' | 'cnc-machining' | 'tshirt-printing';
  material: string;
  quantity: number;
  volumeCm3?: number;
  triangleCount?: number;
  numberOfColors?: number;
  printSize?: string;
}

export interface CostEstimateOutput {
  materialCostEgp: number;
  machineTimeCostEgp: number;
  setupCostEgp: number;
  finishingCostEgp: number;
  volumeDiscountEgp: number;
  unitPriceEgp: number;
  totalPriceEgp: number;
  estimatedLeadDays: number;
  currency: 'EGP';
  assumptions: Record<string, string | number>;
}

const MATERIAL_COST_FACTORS: Record<string, number> = {
  'PLA+ High Speed': 2.2,
  'PETG Structural': 2.8,
  'ABS Industrial': 3.1,
  'Carbon Fiber Nylon (PA-CF)': 5.2,
  'Engineering Tough Resin': 6.0,
  'TPU 95A': 3.8,
  'Aluminum 6061-T6': 3.4,
  'Aluminum 7075-T6': 4.8,
  'Stainless Steel 316L': 5.6,
  'Brass C360': 5.2,
  'Delrin / POM Plastic': 2.4,
  '100% Egyptian Combed Cotton (220 GSM)': 115,
  'Heavyweight French Terry (320 GSM)': 165,
  'Active Dri-Fit Sports Mesh': 95,
};

export function calculateCostEstimateEgp(input: CostEstimateInput): CostEstimateOutput {
  const db = getDb();
  const rule = db
    .prepare('SELECT * FROM pricing_rules WHERE category_slug = ?')
    .get(input.category) as unknown as PricingRuleRow | undefined;

  const baseSetup = rule?.base_setup_fee_egp ?? 100;
  const hourlyRate = rule?.machine_hour_rate_egp ?? 120;
  const matMultiplier = rule?.material_multiplier ?? 1.0;
  const finishingBase = rule?.finishing_fee_egp ?? 40;

  const qty = Math.max(1, Math.round(input.quantity || 1));
  const discountRate = qty >= 50 ? 0.22 : qty >= 20 ? 0.15 : qty >= 10 ? 0.1 : qty >= 5 ? 0.05 : 0;

  let materialCostPerUnit = 100;
  let machineTimePerUnit = 120;
  let finishingPerUnit = finishingBase;
  let estimatedLeadDays = 2;

  if (input.category === '3d-printing') {
    const vol = Math.max(8, input.volumeCm3 || 40);
    const ratePerCm3 = MATERIAL_COST_FACTORS[input.material] ?? 3.0;
    materialCostPerUnit = Math.round(vol * ratePerCm3 * matMultiplier);
    const printHours = Math.max(0.8, vol / 18);
    machineTimePerUnit = Math.round(printHours * hourlyRate);
    finishingPerUnit = Math.round(finishingBase);
    estimatedLeadDays = qty > 15 ? 4 : 2;
  } else if (input.category === 'cnc-machining') {
    const vol = Math.max(25, input.volumeCm3 || 150);
    const ratePerCm3 = MATERIAL_COST_FACTORS[input.material] ?? 3.4;
    // Billet allowance (1.4x part volume)
    materialCostPerUnit = Math.round(vol * 1.4 * ratePerCm3 * matMultiplier);
    const complexityFactor = (input.triangleCount || 50000) > 100000 ? 1.35 : 1.0;
    const machineHours = Math.max(0.75, (vol / 110) * complexityFactor);
    machineTimePerUnit = Math.round(machineHours * hourlyRate);
    finishingPerUnit = Math.round(finishingBase);
    estimatedLeadDays = qty > 20 ? 6 : 4;
  } else {
    // T-Shirt Printing
    const garmentCost = MATERIAL_COST_FACTORS[input.material] ?? 115;
    const colors = Math.max(1, input.numberOfColors || 3);
    const sizeBonus = (input.printSize || '').includes('Full') ? 28 : 15;
    materialCostPerUnit = Math.round(garmentCost);
    machineTimePerUnit = Math.round(25 + colors * 8 + sizeBonus);
    finishingPerUnit = Math.round(finishingBase);
    estimatedLeadDays = qty >= 50 ? 5 : 3;
  }

  const setupPerUnit = Math.round(baseSetup / qty);
  const rawUnitSubtotal = materialCostPerUnit + machineTimePerUnit + setupPerUnit + finishingPerUnit;
  const volumeDiscountPerUnit = Math.round(rawUnitSubtotal * discountRate);
  const unitPriceEgp = Math.max(45, rawUnitSubtotal - volumeDiscountPerUnit);
  const totalPriceEgp = unitPriceEgp * qty;

  return {
    materialCostEgp: materialCostPerUnit,
    machineTimeCostEgp: machineTimePerUnit,
    setupCostEgp: baseSetup,
    finishingCostEgp: finishingPerUnit,
    volumeDiscountEgp: volumeDiscountPerUnit,
    unitPriceEgp,
    totalPriceEgp,
    estimatedLeadDays,
    currency: 'EGP',
    assumptions: {
      pricingSource: 'Masna3ak Admin Pricing Rules (SQLite)',
      material: input.material,
      quantityDiscountApplied: `${Math.round(discountRate * 100)}%`,
      hourlyRateEgp: hourlyRate,
    },
  };
}
