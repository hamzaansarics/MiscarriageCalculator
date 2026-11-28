/**
 * Evidence tables used by the risk engine.
 *
 * IMPORTANT: these numbers are consolidated, rounded approximations of values reported in the
 * published literature listed in REFERENCES. They are meant to give a transparent statistical
 * estimate, NOT an individual prediction. Before any public/clinical release they must be reviewed
 * and signed off by an obstetrician / reproductive-medicine clinician, and re-checked against the
 * current source papers.
 */

export type Point = readonly [number, number];

/** Total risk (%) of clinically-recognised pregnancy loss before 20 weeks, by maternal age (years).
 *  Shape follows Magnus et al., BMJ 2019 (registry cohort). Linear interpolation between anchors. */
export const AGE_RISK_PCT: ReadonlyArray<Point> = [
  [19, 12], [20, 9], [25, 9.5], [30, 11], [32, 12.5], [35, 17], [37, 21],
  [38, 24], [39, 27], [40, 33], [41, 40], [42, 51], [43, 62], [44, 73], [45, 84], [50, 90],
];

/** Age (years) used as the "typical" reference person. */
export const REFERENCE_AGE = 30;

/** Residual risk (%) of loss before 20 weeks once an embryonic heartbeat has been seen, by
 *  gestational week, for a reference-age (~30 y) woman. Anchored on Tong et al., Obstet Gynecol 2008. */
export const HB_RESIDUAL_PCT: ReadonlyArray<Point> = [
  [5, 11.5], [6, 9.4], [7, 4.2], [8, 1.5], [9, 0.8], [10, 0.7],
  [12, 0.6], [14, 0.5], [16, 0.4], [18, 0.3], [20, 0.2],
];

/** Fraction of the total age-specific loss risk that is still "ahead" at a given gestational week
 *  when no ultrasound information is available (losses cluster at 6–9 weeks). */
export const NO_HB_RESIDUAL_FRACTION: ReadonlyArray<Point> = [
  [4, 1], [5, 1], [6, 0.88], [7, 0.72], [8, 0.55], [9, 0.4], [10, 0.28], [11, 0.2],
  [12, 0.14], [13, 0.09], [14, 0.07], [16, 0.05], [18, 0.03], [20, 0.015],
];

/** How strongly maternal age shifts the heartbeat-confirmed table (age effect is mainly chromosomal
 *  and is partly "already expressed" once a heartbeat is seen). */
export const HB_AGE_EXPONENT = 0.85;

/** Weighting of the 3rd, 4th… risk-increasing factor (factors overlap/confound each other). */
export const OVERLAP_WEIGHT = 0.7;
export const FULL_WEIGHT_COUNT = 2;
export const MAX_LN_OR = Math.log(25);
export const MIN_LN_OR = Math.log(0.4);
export const MAX_PROBABILITY = 0.95;

/** Standard error (log-odds) attached to each evidence grade, used for the likely range. */
export const GRADE_SE = { A: 0.12, B: 0.22, C: 0.38 } as const;
export const BASE_SE = 0.2;
export const RANGE_Z = 1.28; // ~80% interval

/** Category bands (probability upper bounds). */
export const CATEGORY_BANDS: ReadonlyArray<{ key: 'low' | 'typical' | 'elevated' | 'high' | 'very_high'; max: number; label: string }> = [
  { key: 'low', max: 0.05, label: 'HOME.RISK_CATEGORIES.LOW' },
  { key: 'typical', max: 0.15, label: 'HOME.RISK_CATEGORIES.TYPICAL' },
  { key: 'elevated', max: 0.3, label: 'HOME.RISK_CATEGORIES.ELEVATED' },
  { key: 'high', max: 0.5, label: 'HOME.RISK_CATEGORIES.HIGH' },
  { key: 'very_high', max: 1.01, label: 'HOME.RISK_CATEGORIES.VERY_HIGH' },
];

export interface Reference { id: number; text: string;   url: string;}

export const REFERENCES: Reference[] = [
  {
    id: 1,
    text: 'HOME.CONTENT.REFERENCE_1',
    url: 'https://doi.org/10.1136/bmj.l869'
  },
  {
    id: 2,
    text: 'HOME.CONTENT.REFERENCE_2',
    url: 'https://pubmed.ncbi.nlm.nih.gov/18310375/'
  },
  {
    id: 3,
    text: 'HOME.CONTENT.REFERENCE_3',
    url: 'https://doi.org/10.1016/S0140-6736(21)00682-6'
  },
  {
    id: 4,
    text: 'HOME.CONTENT.REFERENCE_4',
    url: 'https://doi.org/10.1056/NEJMra1302417'
  },
  {
    id: 5,
    text: 'HOME.CONTENT.REFERENCE_5',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Barnhart+2016+baseline+dynamics+serum+hCG+early+viable+pregnancy'
  },
  {
    id: 6,
    text: 'HOME.CONTENT.REFERENCE_6',
    url: 'https://www.eshre.eu/Guidelines-and-Legal/Guidelines/Recurrent-pregnancy-loss'
  },
  {
    id: 7,
    text: 'HOME.CONTENT.REFERENCE_7',
    url: 'https://www.acog.org/clinical/clinical-guidance/practice-bulletin/articles/2018/11/early-pregnancy-loss'
  },
  {
    id: 8,
    text: 'HOME.CONTENT.REFERENCE_8',
    url: 'https://doi.org/10.1097/AOG.0b013e3181b79796'
  },
  {
    id: 9,
    text: 'HOME.CONTENT.REFERENCE_9',
    url: 'https://doi.org/10.1111/j.1471-0528.2006.01193.x'
  },
  {
    id: 10,
    text: 'HOME.CONTENT.REFERENCE_10',
    url: 'https://doi.org/10.1093/aje/kwt334'
  },
  {
    id: 11,
    text: 'HOME.CONTENT.REFERENCE_11',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=Metwally+Effect+of+increased+body+mass+index+on+pregnancy+outcome+2008'
  },
  {
    id: 12,
    text: 'HOME.CONTENT.REFERENCE_12',
    url: 'https://doi.org/10.1136/bmj.d2616'
  },
  {
    id: 13,
    text: 'HOME.CONTENT.REFERENCE_13',
    url: 'https://doi.org/10.1093/humrep/17.6.1649'
  },
  {
    id: 14,
    text: 'HOME.CONTENT.REFERENCE_14',
    url: 'https://doi.org/10.1002/uog.10056'
  },
  {
    id: 15,
    text: 'HOME.CONTENT.REFERENCE_15',
    url: 'https://doi.org/10.1016/j.fertnstert.2008.01.051'
  },
  {
    id: 16,
    text: 'HOME.CONTENT.REFERENCE_16',
    url: 'https://doi.org/10.1016/S0140-6736(03)12771-7'
  },
  {
    id: 17,
    text: 'HOME.CONTENT.REFERENCE_17',
    url: 'https://doi.org/10.1093/humrep/den321'
  },
  {
    id: 18,
    text: 'HOME.CONTENT.REFERENCE_18',
    url: 'https://doi.org/10.1097/AOG.0b013e31821568de'
  },
  {
    id: 19,
    text: 'HOME.CONTENT.REFERENCE_19',
    url: 'https://pubmed.ncbi.nlm.nih.gov/7658510/'
  },
  {
    id: 20,
    text: 'HOME.CONTENT.REFERENCE_20',
    url: 'https://pubmed.ncbi.nlm.nih.gov/1182090/'
  },
  {
    id: 21,
    text: 'HOME.CONTENT.REFERENCE_21',
    url: 'https://pubmed.ncbi.nlm.nih.gov/2611170/'
  },
  {
    id: 22,
    text: 'HOME.CONTENT.REFERENCE_22',
    url: 'https://pubmed.ncbi.nlm.nih.gov/26329421/'
  },
  {
    id: 23,
    text: 'HOME.CONTENT.REFERENCE_23',
    url: 'https://pubmed.ncbi.nlm.nih.gov/?term=maternal+alcohol+consumption+spontaneous+abortion+miscarriage'
  }
];