export type Mode = 'basic' | 'advanced';

export type Heartbeat = 'seen' | 'not_seen' | 'not_scanned';
export type Dating = 'lmp' | 'ivf' | 'ultrasound';
export type Bleeding = 'none' | 'spotting' | 'moderate' | 'heavy';
export type Pain = 'none' | 'mild' | 'moderate' | 'severe';
export type Conception = 'natural' | 'ivf' | 'ivf_pgta' | 'donor_egg';
export type Fetuses = 'single' | 'twins';
export type Dfi = 'unknown' | 'normal' | 'elevated';
export type Thyroid = 'unknown' | 'none' | 'treated' | 'tpo_positive' | 'hypo_untreated' | 'hyper_untreated';
export type Diabetes = 'unknown' | 'none' | 'controlled' | 'moderate' | 'poor';
export type Aps = 'unknown' | 'none' | 'treated' | 'untreated';
export type Uterine =
  | 'unknown' | 'none' | 'septate' | 'other_congenital'
  | 'submucosal_fibroid' | 'adhesions' | 'adenomyosis';
export type Embryo = 'unknown' | 'seen' | 'not_seen';
export type YolkSac = 'unknown' | 'normal' | 'abnormal' | 'not_seen';
export type Hematoma = 'unknown' | 'none' | 'small' | 'moderate' | 'large';
export type Location = 'unknown' | 'confirmed' | 'not_confirmed';
export type Nausea = 'unknown' | 'present' | 'absent';
export type Smoking = 'unknown' | 'none' | 'light' | 'heavy';
export type Alcohol = 'unknown' | 'none' | 'occasional' | 'weekly' | 'daily';
export type Caffeine = 'unknown' | 'low' | 'moderate' | 'high';

export interface CalculatorInput {
  // Step 1 – pregnancy details
  weeks: number | null;
  days: number | null;
  dating: Dating;
  heartbeat: Heartbeat;
  age: number | null;
  bleeding: Bleeding;
  pain: Pain;
  conception: Conception;
  donorAge: number | null;
  fetuses: Fetuses;
  // Step 2 – reproductive history
  priorMiscarriages: number; // 0..4 (4 = four or more)
  priorLiveBirths: number; // 0..2 (2 = two or more)
  priorStillbirth: boolean;
  shortInterval: boolean;
  // Step 3 – partner & genetics
  partnerAge: number | null;
  spermDfi: Dfi;
  partnerSmoking: boolean;
  chromosomalRearrangement: boolean;
  // Step 4 – medical, uterine, infections
  thyroid: Thyroid;
  diabetes: Diabetes;
  aps: Aps;
  uterine: Uterine;
  pcos: boolean;
  lupus: boolean;
  hypertension: boolean;
  thrombophilia: boolean;
  celiac: boolean;
  teratogenic: boolean;
  bv: boolean;
  chlamydia: boolean;
  syphilis: boolean;
  torch: boolean;
  endometritis: boolean;
  fever: boolean;
  // Step 5 – ultrasound, hCG, hormones
  location: Location;
  embryo: Embryo;
  hr: number | null;
  crl: number | null;
  msd: number | null;
  yolkSac: YolkSac;
  hematoma: Hematoma;
  hcg1: number | null;
  hcg2: number | null;
  hcgHours: number | null;
  progesterone: number | null;
  nausea: Nausea;
  // Step 6 – lifestyle & body
  heightCm: number | null;
  weightKg: number | null;
  smoking: Smoking;
  alcohol: Alcohol;
  caffeine: Caffeine;
  drugs: boolean;
}

export const DEFAULT_INPUT: CalculatorInput = {
  weeks: null, days: 0, dating: 'lmp', heartbeat: 'not_scanned', age: null,
  bleeding: 'none', pain: 'none', conception: 'natural', donorAge: null, fetuses: 'single',
  priorMiscarriages: 0, priorLiveBirths: 0, priorStillbirth: false, shortInterval: false,
  partnerAge: null, spermDfi: 'unknown', partnerSmoking: false, chromosomalRearrangement: false,
  thyroid: 'unknown', diabetes: 'unknown', aps: 'unknown', uterine: 'unknown',
  pcos: false, lupus: false, hypertension: false, thrombophilia: false, celiac: false, teratogenic: false,
  bv: false, chlamydia: false, syphilis: false, torch: false, endometritis: false, fever: false,
  location: 'unknown', embryo: 'unknown', hr: null, crl: null, msd: null,
  yolkSac: 'unknown', hematoma: 'unknown',
  hcg1: null, hcg2: null, hcgHours: null, progesterone: null, nausea: 'unknown',
  heightCm: null, weightKg: null, smoking: 'unknown', alcohol: 'unknown', caffeine: 'unknown', drugs: false,
};

export type EvidenceGrade = 'A' | 'B' | 'C';

export interface AppliedFactor {
  id: string;
  group: string;
  label: string;
  detail: string;
  labelParams?: Record<string, unknown>;
  detailParams?: Record<string, unknown>;
  oddsRatio: number;
  grade: EvidenceGrade;
  source: string;
  /** Approximate change in absolute risk (percentage points) caused by this factor alone. */
  effectPp: number;
}

export type AlertSeverity = 'emergency' | 'urgent' | 'info';
export interface RiskAlert {
  severity: AlertSeverity;
  title: string;
  message: string;
  titleParams?: Record<string, unknown>;
  messageParams?: Record<string, unknown>;
}

export type RiskCategory = 'low' | 'typical' | 'elevated' | 'high' | 'very_high';

export interface ValidationIssue {
  field: string;
  step: number;
  message: string;
}

export interface HcgEvaluation {
  status: 'adequate' | 'slow' | 'plateau' | 'falling' | 'not_informative' | 'invalid';
  pct48: number | null;
  minExpectedPct: number | null;
  message: string;
  params?: Record<string, unknown>;
}

export interface RiskResult {
  status: 'ok' | 'invalid' | 'nonviable_criteria';
  mode: Mode;
  issues: ValidationIssue[];
  gaDays: number;
  gaLabel: string;
  probability: number | null;
  low: number | null;
  high: number | null;
  category: RiskCategory | null;
  categoryLabel: string;
  referenceRisk: number | null;
  baselineRisk: number | null;
  ageBaselinePct: number | null;
  baselineExplanation: string;
  baselineExplanationParams?: Record<string, unknown>;
  factors: AppliedFactor[];
  alerts: RiskAlert[];
  completeness: { answered: number; total: number };
  notes: string[];
}
