// Federal income tax estimate for tax year 2026 (returns filed in 2027).
// Sources: IRS Rev. Proc. 2025-32 (inflation adjustments) and the One, Big, Beautiful Bill Act.
// To update for a new year, change the numbers in this block and the TAX_YEAR label.

export const TAX_YEAR = 2026;

export type FilingStatus = 'SINGLE' | 'MFJ' | 'HEAD_OF_HOUSEHOLD';

type Bracket = { limit: number; rate: number };

export const BRACKETS: Record<FilingStatus, Bracket[]> = {
  SINGLE: [
    { limit: 12400, rate: 0.10 },
    { limit: 50400, rate: 0.12 },
    { limit: 105700, rate: 0.22 },
    { limit: 201775, rate: 0.24 },
    { limit: 256225, rate: 0.32 },
    { limit: 640600, rate: 0.35 },
    { limit: Infinity, rate: 0.37 },
  ],
  MFJ: [
    { limit: 24800, rate: 0.10 },
    { limit: 100800, rate: 0.12 },
    { limit: 211400, rate: 0.22 },
    { limit: 403550, rate: 0.24 },
    { limit: 512450, rate: 0.32 },
    { limit: 768700, rate: 0.35 },
    { limit: Infinity, rate: 0.37 },
  ],
  HEAD_OF_HOUSEHOLD: [
    { limit: 17700, rate: 0.10 },
    { limit: 67450, rate: 0.12 },
    { limit: 105700, rate: 0.22 },
    { limit: 201750, rate: 0.24 },
    { limit: 256200, rate: 0.32 },
    { limit: 640600, rate: 0.35 },
    { limit: Infinity, rate: 0.37 },
  ],
};

// Long-term capital gains: top of the 0% and 15% ranges (taxable income).
export const LTCG_BRACKETS: Record<FilingStatus, Bracket[]> = {
  SINGLE: [
    { limit: 49450, rate: 0 },
    { limit: 545500, rate: 0.15 },
    { limit: Infinity, rate: 0.20 },
  ],
  MFJ: [
    { limit: 98900, rate: 0 },
    { limit: 613700, rate: 0.15 },
    { limit: Infinity, rate: 0.20 },
  ],
  HEAD_OF_HOUSEHOLD: [
    { limit: 66200, rate: 0 },
    { limit: 579600, rate: 0.15 },
    { limit: Infinity, rate: 0.20 },
  ],
};

export const STANDARD_DEDUCTION: Record<FilingStatus, number> = {
  SINGLE: 16100,
  MFJ: 32200,
  HEAD_OF_HOUSEHOLD: 24150,
};

// State and local tax (SALT) cap: $40,400, reduced by 30% of MAGI above $505,000, never below $10,000.
export const SALT = { cap: 40400, phaseStart: 505000, phaseRate: 0.30, floor: 10000 };

// Charitable cash gifts: up to $1,000 ($2,000 joint) for non-itemizers; itemizers lose the first 0.5% of AGI.
export const CHARITY_NON_ITEMIZER: Record<FilingStatus, number> = { SINGLE: 1000, MFJ: 2000, HEAD_OF_HOUSEHOLD: 1000 };
export const CHARITY_FLOOR_RATE = 0.005;

// Deduction for age 65+: $6,000 per person, reduced by 6% of MAGI above $75,000 ($150,000 joint). 2025-2028.
export const SENIOR = { perPerson: 6000, rate: 0.06, start: { SINGLE: 75000, MFJ: 150000, HEAD_OF_HOUSEHOLD: 75000 } };

// Qualified tips (max $25,000) and overtime premium (max $12,500; $25,000 joint): reduced by $100 per $1,000
// of MAGI above $150,000 ($300,000 joint). 2025-2028.
export const TIPS_MAX = 25000;
export const OVERTIME_MAX: Record<FilingStatus, number> = { SINGLE: 12500, MFJ: 25000, HEAD_OF_HOUSEHOLD: 12500 };
export const TIPS_OT_START: Record<FilingStatus, number> = { SINGLE: 150000, MFJ: 300000, HEAD_OF_HOUSEHOLD: 150000 };

// Child tax credit $2,200 per child, $500 per other dependent; reduced by $50 per $1,000 (or part) above
// $200,000 ($400,000 joint).
export const CTC = { perChild: 2200, perOther: 500, step: 50, start: { SINGLE: 200000, MFJ: 400000, HEAD_OF_HOUSEHOLD: 200000 } };

export interface TaxInput {
  filingStatus: FilingStatus;
  w2Income: number;
  interestIncome: number;
  dividendIncome: number;
  iraDistribution: number;
  netBusinessIncome: number;
  netRentalIncome: number;
  shortTermCapitalGains: number;
  longTermCapitalGains: number;
  adjustments: number;
  deductionType: 'STANDARD' | 'ITEMIZED';
  itemizedMortgage: number;
  itemizedSALT: number;
  itemizedOther: number;
  charitableCash: number;
  qualifyingChildren: number;
  otherDependents: number;
  taxpayer65: boolean;
  spouse65: boolean;
  qualifiedTips: number;
  overtimePremium: number;
}

export interface TaxResult {
  totalIncome: number;
  agi: number;
  saltCap: number;
  baseDeduction: number;
  charityDeduction: number;
  seniorDeduction: number;
  tipsDeduction: number;
  overtimeDeduction: number;
  itemizedLimitation: number;
  totalDeductions: number;
  taxableIncome: number;
  ordinaryTax: number;
  ltcgTax: number;
  credits: number;
  totalTax: number;
  effectiveRate: number;
  marginalRate: number;
}

const pos = (n: number) => (n > 0 ? n : 0);

export function computeTax(i: TaxInput): TaxResult {
  const fs = i.filingStatus;
  const totalIncome =
    i.w2Income + i.interestIncome + i.dividendIncome + i.iraDistribution + i.netBusinessIncome +
    i.netRentalIncome + i.shortTermCapitalGains + i.longTermCapitalGains;
  const agi = pos(totalIncome - i.adjustments);
  const magi = agi;

  const saltCap = Math.max(SALT.floor, SALT.cap - SALT.phaseRate * pos(magi - SALT.phaseStart));

  let baseDeduction: number;
  let charityDeduction: number;
  let itemizedTotal = 0;
  if (i.deductionType === 'ITEMIZED') {
    charityDeduction = pos(i.charitableCash - CHARITY_FLOOR_RATE * agi);
    itemizedTotal = i.itemizedMortgage + Math.min(i.itemizedSALT, saltCap) + i.itemizedOther + charityDeduction;
    baseDeduction = itemizedTotal - charityDeduction;
  } else {
    baseDeduction = STANDARD_DEDUCTION[fs];
    charityDeduction = Math.min(i.charitableCash, CHARITY_NON_ITEMIZER[fs]);
  }

  const seniors = (i.taxpayer65 ? 1 : 0) + (fs === 'MFJ' && i.spouse65 ? 1 : 0);
  const seniorDeduction = pos(seniors * SENIOR.perPerson - SENIOR.rate * pos(magi - SENIOR.start[fs]));

  const tipsOtReduction = 0.1 * pos(magi - TIPS_OT_START[fs]);
  const tipsDeduction = pos(Math.min(i.qualifiedTips, TIPS_MAX) - tipsOtReduction);
  const overtimeDeduction = pos(Math.min(i.overtimePremium, OVERTIME_MAX[fs]) - tipsOtReduction);

  let taxable = pos(agi - baseDeduction - charityDeduction - seniorDeduction - tipsDeduction - overtimeDeduction);

  // Itemized deductions are worth at most 35%: reduce by 2/37 of the lesser of itemized deductions
  // or taxable income in the 37% bracket.
  let itemizedLimitation = 0;
  if (i.deductionType === 'ITEMIZED') {
    const start37 = BRACKETS[fs][5].limit;
    itemizedLimitation = (2 / 37) * Math.min(itemizedTotal, pos(taxable - start37));
    taxable = pos(taxable - itemizedLimitation);
  }

  const ltcg = Math.min(pos(i.longTermCapitalGains), taxable);
  const ordinaryTaxable = taxable - ltcg;

  let ordinaryTax = 0;
  let marginalRate = 0;
  let prev = 0;
  for (const b of BRACKETS[fs]) {
    if (ordinaryTaxable > prev) {
      ordinaryTax += (Math.min(ordinaryTaxable, b.limit) - prev) * b.rate;
      marginalRate = b.rate;
    }
    prev = b.limit;
  }

  let ltcgTax = 0;
  prev = 0;
  for (const b of LTCG_BRACKETS[fs]) {
    const start = Math.max(ordinaryTaxable, prev);
    const end = Math.min(taxable, b.limit);
    if (end > start) ltcgTax += (end - start) * b.rate;
    prev = b.limit;
  }

  const rawCredit = CTC.perChild * pos(i.qualifyingChildren) + CTC.perOther * pos(i.otherDependents);
  const ctcReduction = CTC.step * Math.ceil(pos(magi - CTC.start[fs]) / 1000);
  const credits = Math.min(pos(rawCredit - ctcReduction), ordinaryTax + ltcgTax);

  const totalTax = pos(ordinaryTax + ltcgTax - credits);
  const totalDeductions = baseDeduction + charityDeduction + seniorDeduction + tipsDeduction + overtimeDeduction - itemizedLimitation;

  return {
    totalIncome,
    agi,
    saltCap,
    baseDeduction,
    charityDeduction,
    seniorDeduction,
    tipsDeduction,
    overtimeDeduction,
    itemizedLimitation,
    totalDeductions,
    taxableIncome: taxable,
    ordinaryTax,
    ltcgTax,
    credits,
    totalTax,
    effectiveRate: totalIncome > 0 ? (totalTax / totalIncome) * 100 : 0,
    marginalRate: marginalRate * 100,
  };
}
