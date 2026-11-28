import {
  AppliedFactor, CalculatorInput, DEFAULT_INPUT, EvidenceGrade, HcgEvaluation, Mode,
  RiskAlert, RiskCategory, RiskResult, ValidationIssue,
} from '../Files/risk.models'
import {
  AGE_RISK_PCT, BASE_SE, CATEGORY_BANDS, FULL_WEIGHT_COUNT, GRADE_SE, HB_AGE_EXPONENT,
  HB_RESIDUAL_PCT, MAX_LN_OR, MAX_PROBABILITY, MIN_LN_OR, NO_HB_RESIDUAL_FRACTION,
  OVERLAP_WEIGHT, Point, RANGE_Z, REFERENCE_AGE,
} from '../Files/risk-data';

/* ------------------------------------------------------------------ helpers */

const logit = (p: number): number => Math.log(p / (1 - p));
const expit = (x: number): number => 1 / (1 + Math.exp(-x));
const clamp = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const odds = (p: number): number => p / (1 - p);

export function interp(points: ReadonlyArray<Point>, x: number): number {
  if (x <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 1; i < points.length; i++) {
    const [x1, y1] = points[i];
    if (x <= x1) {
      const [x0, y0] = points[i - 1];
      return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
    }
  }
  return last[1];
}

const isNum = (v: number | null | undefined): v is number => typeof v === 'number' && Number.isFinite(v);

export function gaLabel(days: number): string {
  return `${Math.floor(days / 7)}w${days % 7}d`;
}

export function bmiOf(heightCm: number | null, weightKg: number | null): number | null {
  if (!isNum(heightCm) || !isNum(weightKg) || heightCm <= 0) return null;
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function categoryOf(p: number): { key: RiskCategory; label: string } {
  for (const b of CATEGORY_BANDS) if (p < b.max) return { key: b.key, label: b.label };
  return { key: 'very_high', label: 'HOME.RISK_CATEGORIES.VERY_HIGH' };
}

/** Basic mode only uses the core fields; everything else is reset to neutral defaults. */
export function toBasicInput(i: CalculatorInput): CalculatorInput {
  return {
    ...DEFAULT_INPUT,
    weeks: i.weeks, days: i.days, heartbeat: i.heartbeat, age: i.age, bleeding: i.bleeding,
    conception: i.conception, donorAge: i.donorAge, priorMiscarriages: i.priorMiscarriages,
  };
}

/* --------------------------------------------------------------- validation */

export function validateInput(raw: CalculatorInput, mode: Mode): ValidationIssue[] {
  const i = mode === 'basic' ? toBasicInput(raw) : raw;
  const out: ValidationIssue[] = [];
  const add = (field: string, step: number, message: string) => out.push({ field, step, message });

  if (!isNum(i.weeks) || !Number.isInteger(i.weeks)) add('weeks', 1, 'HOME.VALIDATION.WEEKS_REQUIRED');
  else if (i.weeks < 4) add('weeks', 1, 'HOME.VALIDATION.WEEKS_TOO_EARLY');
  else if (i.weeks >= 20) add('weeks', 1, 'HOME.VALIDATION.WEEKS_TOO_LATE');

  if (!isNum(i.days) || !Number.isInteger(i.days) || i.days < 0 || i.days > 6) add('days', 1, 'HOME.VALIDATION.DAYS');

  if (!isNum(i.age)) add('age', 1, 'HOME.VALIDATION.AGE_REQUIRED');
  else if (i.age < 15 || i.age > 55) add('age', 1, 'HOME.VALIDATION.AGE_RANGE');

  if (i.conception === 'donor_egg') {
    if (!isNum(i.donorAge)) add('donorAge', 1, 'HOME.VALIDATION.DONOR_AGE_REQUIRED');
    else if (i.donorAge < 18 || i.donorAge > 50) add('donorAge', 1, 'HOME.VALIDATION.DONOR_AGE_RANGE');
  }

  if (mode === 'advanced') {
    if (isNum(i.partnerAge) && (i.partnerAge < 15 || i.partnerAge > 90)) add('partnerAge', 3, 'HOME.VALIDATION.PARTNER_AGE_RANGE');
    if (isNum(i.hr) && (i.hr < 20 || i.hr > 300)) add('hr', 5, 'HOME.VALIDATION.HEART_RATE_RANGE');
    if (isNum(i.crl) && (i.crl < 1 || i.crl > 120)) add('crl', 5, 'HOME.VALIDATION.CRL_RANGE');
    if (isNum(i.msd) && (i.msd < 1 || i.msd > 100)) add('msd', 5, 'HOME.VALIDATION.MSD_RANGE');
    const h = [i.hcg1, i.hcg2, i.hcgHours].filter(isNum).length;
    if (h > 0 && h < 3) add('hcg1', 5, 'HOME.VALIDATION.HCG_ALL_FIELDS');
    if (h === 3) {
      if (i.hcg1! <= 0 || i.hcg2! <= 0) add('hcg1', 5, 'HOME.VALIDATION.HCG_POSITIVE');
      if (i.hcgHours! < 12 || i.hcgHours! > 168) add('hcgHours', 5, 'HOME.VALIDATION.HCG_HOURS');
    }
    if (isNum(i.progesterone) && (i.progesterone < 0 || i.progesterone > 200)) add('progesterone', 5, 'HOME.VALIDATION.PROGESTERONE_RANGE');
    const hw = [i.heightCm, i.weightKg].filter(isNum).length;
    if (hw === 1) add('height', 6, 'HOME.VALIDATION.HEIGHT_WEIGHT_BOTH');
    if (isNum(i.heightCm) && (i.heightCm < 120 || i.heightCm > 220)) add('height', 6, 'HOME.VALIDATION.HEIGHT_RANGE');
    if (isNum(i.weightKg) && (i.weightKg < 30 || i.weightKg > 250)) add('weight', 6, 'HOME.VALIDATION.WEIGHT_RANGE');
  }
  return out;
}

/* -------------------------------------------------------------------- hCG */

export function evaluateHcg(h1: number | null, h2: number | null, hours: number | null, gaWeeks: number | null): HcgEvaluation {
  if (!isNum(h1) || !isNum(h2) || !isNum(hours) || h1 <= 0 || h2 <= 0 || hours < 12 || hours > 168) {
    return { status: 'invalid', pct48: null, minExpectedPct: null, message: 'HOME.HCG.INVALID' };
  }
  const pct48 = (Math.pow(h2 / h1, 48 / hours) - 1) * 100;
  const minExpectedPct = h1 < 1500 ? 49 : h1 <= 3000 ? 40 : 33;
  if (h1 > 10000 || (isNum(gaWeeks) && gaWeeks >= 10)) {
    return { status: 'not_informative', pct48, minExpectedPct, message: 'HOME.HCG.NOT_INFORMATIVE' };
  }
  if (pct48 >= minExpectedPct) {
    return { status: 'adequate', pct48, minExpectedPct, message: 'HOME.HCG.ADEQUATE', params: { rise: pct48.toFixed(0), minimum: minExpectedPct } };
  }
  if (pct48 > 10) {
    return { status: 'slow', pct48, minExpectedPct, message: 'HOME.HCG.SLOW', params: { rise: pct48.toFixed(0), minimum: minExpectedPct } };
  }
  if (pct48 >= -10) {
    return { status: 'plateau', pct48, minExpectedPct, message: 'HOME.HCG.PLATEAU', params: { rise: pct48.toFixed(0) } };
  }
  return { status: 'falling', pct48, minExpectedPct, message: 'HOME.HCG.FALLING', params: { rise: pct48.toFixed(0) } };
}

/* ------------------------------------------------------------- baseline */

function ageRiskPct(input: CalculatorInput): number {
  const ageForEgg = input.conception === 'donor_egg' ? (input.donorAge as number) : (input.age as number);
  let pct = interp(AGE_RISK_PCT, ageForEgg);
  if (input.conception === 'ivf_pgta') {
    // Chromosomally-tested (euploid) embryos remove most of the age-related aneuploidy risk.
    pct = clamp(8 + 0.15 * (pct - 11), 7, 18);
  }
  return pct;
}

function baseline(hb: CalculatorInput['heartbeat'], gaWeeks: number, agePct: number): number {
  if (hb === 'seen') {
    const ref = interp(HB_RESIDUAL_PCT, gaWeeks) / 100;
    const ageOdds = odds(agePct / 100) / odds(interp(AGE_RISK_PCT, REFERENCE_AGE) / 100);
    return expit(logit(ref) + HB_AGE_EXPONENT * Math.log(ageOdds));
  }
  return (agePct / 100) * interp(NO_HB_RESIDUAL_FRACTION, gaWeeks);
}

/* -------------------------------------------------------------- factors */

interface Ctx { gaDays: number; gaWeeks: number; }

/** From this gestational age a scan WITHOUT a heartbeat is treated as a strong finding: the
 *  baseline is replaced by a floor reflecting that (if dates are right) the pregnancy has almost
 *  always already failed; the residual probability reflects the chance that the dates are wrong. */
const HB_FLOOR_FROM_WEEKS = 6;
function noHeartbeatFloor(gaWeeks: number): number {
  return gaWeeks < 7 ? 0.2 : gaWeeks < 8 ? 0.45 : 0.7;
}

function buildFactors(i: CalculatorInput, ctx: Ctx): { factors: Omit<AppliedFactor, 'effectPp'>[]; notes: string[]; hcg: HcgEvaluation | null } {
  const F: Omit<AppliedFactor, 'effectPp'>[] = [];
  const notes: string[] = [];
  const add = (id: string, group: string, or: number, grade: EvidenceGrade, source: string) => {
    if (Math.abs(or - 1) > 1e-9) {
      const key = id.toUpperCase().replace(/-/g, '_');
      F.push({
        id,
        group: `HOME.GROUPS.${group.toUpperCase()}`,
        label: `HOME.FACTORS.${key}.LABEL`,
        detail: `HOME.FACTORS.${key}.DETAIL`,
        oddsRatio: or, grade, source
      });
    }
  };
  const hbSeen = i.heartbeat === 'seen';
  const gw = ctx.gaWeeks;

  // ---- Pregnancy
  if (i.heartbeat === 'not_seen' && gw < HB_FLOOR_FROM_WEEKS) {
    add('hb-absent', 'Ultrasound', 1.5, 'B', 'Refs 2, 4');
  }
  if (i.bleeding !== 'none') {
    const base = i.bleeding === 'spotting' ? 1.5 : i.bleeding === 'moderate' ? 2.4 : 3.5;
    const or = hbSeen ? Math.pow(base, 0.7) : base; // bleeding matters less once a heartbeat is confirmed
    add('bleeding', 'Symptoms', or, 'B', 'Ref 8');
  }
  if (i.pain !== 'none') {
    const or = i.pain === 'mild' ? 1.1 : i.pain === 'moderate' ? 1.4 : 1.8;
    add('pain', 'Symptoms', or, 'C', 'Ref 7');
  }
  if (i.fetuses === 'twins') add('twins', 'Pregnancy', 1.4, 'C', 'Ref 9');

  // ---- Conception
  if (i.conception === 'ivf') add('ivf', 'Conception', 1.15, 'B', 'Ref 9');
  if (i.conception === 'donor_egg') {
    add('donor-egg', 'Conception', 1.1, 'C', 'Ref 1');
    if ((i.age ?? 0) > 35) {
      const or = Math.min(1.4, 1 + 0.02 * ((i.age as number) - 35));
      add('recipient-age', 'Conception', or, 'C', 'Ref 1');
    }
  }

  // ---- History
  const pm = i.priorMiscarriages;
  if (pm > 0) {
    const or = [1, 1.4, 2.5, 4, 5][clamp(pm, 0, 4)];
    add('prior-miscarriages', 'History', or, 'A', 'Refs 1, 3, 6');
  }
  if (i.priorLiveBirths > 0) add('live-birth', 'History', i.priorLiveBirths >= 2 ? 0.75 : 0.85, 'B', 'Refs 1, 3');
  if (i.priorStillbirth) add('stillbirth', 'History', 1.4, 'C', 'Ref 3');
  if (i.shortInterval) add('interval', 'History', 1.2, 'C', 'Ref 9');

  // ---- Partner
  if (isNum(i.partnerAge) && i.partnerAge >= 40) add('partner-age', 'Partner', i.partnerAge >= 45 ? 1.5 : 1.25, 'B', 'Ref 13');
  if (i.spermDfi === 'elevated') add('dfi', 'Partner', 1.9, 'B', 'Ref 17');
  if (i.partnerSmoking) add('partner-smoking', 'Partner', 1.1, 'C', 'Ref 10');
  if (i.chromosomalRearrangement) add('rearrangement', 'Genetics', 2.8, 'B', 'Ref 6');

  // ---- Medical
  const th: Record<string, number> = {
    treated: 1.1,
    tpo_positive: 2,
    hypo_untreated: 2,
    hyper_untreated: 1.8,
  };
  if (th[i.thyroid]) add('thyroid', 'Medical', th[i.thyroid], i.thyroid === 'treated' ? 'C' : 'B', 'Ref 12');
  const dm: Record<string, number> = {
    controlled: 1.1,
    moderate: 1.7,
    poor: 3,
  };
  if (dm[i.diabetes]) add('diabetes', 'Medical', dm[i.diabetes], 'B', 'Ref 9');
  if (i.aps === 'untreated') add('aps-untreated', 'Medical', 3, 'A', 'Ref 6');
  if (i.aps === 'treated') add('aps-treated', 'Medical', 1.6, 'B', 'Ref 6');
  const ut: Record<string, [number, EvidenceGrade, string]> = {
    septate: [2.7, 'B', 'Ref 14'],
    other_congenital: [1.8, 'B', 'Ref 14'],
    submucosal_fibroid: [1.7, 'B', 'Ref 15'],
    adhesions: [2, 'C', 'Ref 6'],
    adenomyosis: [1.3, 'C', 'Ref 6'],
  };
  if (ut[i.uterine]) add('uterine', 'Medical', ut[i.uterine][0], ut[i.uterine][1], ut[i.uterine][2]);
  if (i.pcos) add('pcos', 'Medical', 1.3, 'B', 'Ref 6');
  if (i.lupus) add('lupus', 'Medical', 1.8, 'B', 'Ref 6');
  if (i.hypertension) add('hypertension', 'Medical', 1.3, 'C', 'Ref 9');
  if (i.thrombophilia) add('thrombophilia', 'Medical', 1.6, 'B', 'Ref 16');
  if (i.celiac) add('celiac', 'Medical', 1.4, 'C', 'Ref 9');
  if (i.teratogenic) add('meds', 'Medical', 2.5, 'B', 'Ref 7');

  // ---- Infections
  if (i.bv) add('bv', 'Infection', 1.4, 'C', 'Ref 9');
  if (i.chlamydia) add('chlamydia', 'Infection', 1.3, 'C', 'Ref 9');
  if (i.syphilis) add('syphilis', 'Infection', 2.5, 'B', 'Ref 9');
  if (i.torch) add('torch', 'Infection', 2, 'C', 'Ref 9');
  if (i.endometritis) add('endometritis', 'Infection', 1.7, 'C', 'Ref 6');
  if (i.fever) add('fever', 'Infection', 1.5, 'C', 'Ref 9');

  // ---- Ultrasound
  if (hbSeen && isNum(i.hr)) {
    const or = i.hr < 90 ? 10 : i.hr < 100 ? 4 : i.hr < 110 ? 2 : 1;
    add('hr', 'Ultrasound', or, 'B', 'Ref 19');
  }
  if (isNum(i.crl) && i.crl >= 3 && i.dating !== 'ultrasound') {
    const crlDays = 8.052 * Math.sqrt(i.crl) + 23.73;
    const lag = ctx.gaDays - crlDays;
    const reliable = i.dating === 'ivf';
    const or = reliable ? (lag >= 6 ? 3.5 : lag >= 3 ? 1.8 : 1) : (lag >= 10 ? 3 : lag >= 7 ? 1.6 : 1);
    if (or > 1) add('crl-lag', 'Ultrasound', or, 'B', 'Ref 20');
  }
  if (i.yolkSac === 'abnormal') add('yolk', 'Ultrasound', 2.5, 'C', 'Ref 4');
  if (i.yolkSac === 'not_seen') add('yolk-absent', 'Ultrasound', 1.8, 'C', 'Ref 4');
  if (i.hematoma === 'small') add('sch-small', 'Ultrasound', 1.2, 'C', 'Ref 18');
  if (i.hematoma === 'moderate') add('sch-moderate', 'Ultrasound', 1.7, 'B', 'Ref 18');
  if (i.hematoma === 'large') add('sch-large', 'Ultrasound', 2.5, 'B', 'Ref 18');

  // ---- hCG / hormones
  let hcg: HcgEvaluation | null = null;
  if (isNum(i.hcg1) && isNum(i.hcg2) && isNum(i.hcgHours)) {
    hcg = evaluateHcg(i.hcg1, i.hcg2, i.hcgHours, gw);
    if (hcg.status === 'slow') add('hcg', 'hCG', 3.5, 'B', 'Ref 5');
    if (hcg.status === 'plateau') add('hcg', 'hCG', 7, 'B', 'Ref 5');
    if (hcg.status === 'falling') add('hcg', 'hCG', 15, 'B', 'Ref 5');
    if (hcg.status === 'not_informative') notes.push(hcg.message);
  }
  if (isNum(i.progesterone)) {
    if (i.conception !== 'natural') {
      notes.push('HOME.NOTES.PROGESTERONE_IVF');
    } else {
      const p = i.progesterone;
      const or = p < 5 ? 6 : p < 10 ? 3 : p < 15 ? 1.8 : p >= 25 ? 0.8 : 1;
      add('progesterone', 'Hormones', or, 'C', 'Ref 7');
    }
  }
  if (i.nausea === 'present') add('nausea', 'Symptoms', 0.7, 'B', 'Ref 21');

  // ---- Lifestyle
  const bmi = bmiOf(i.heightCm, i.weightKg);
  if (bmi !== null) {
    const b = bmi.toFixed(1);
    if (bmi < 18.5) add('bmi', 'Lifestyle', 1.2, 'B', 'Ref 11');
    else if (bmi >= 40) add('bmi', 'Lifestyle', 1.8, 'B', 'Ref 11');
    else if (bmi >= 35) add('bmi', 'Lifestyle', 1.6, 'B', 'Ref 11');
    else if (bmi >= 30) add('bmi', 'Lifestyle', 1.3, 'B', 'Ref 11');
    else if (bmi >= 25) add('bmi', 'Lifestyle', 1.1, 'B', 'Ref 11');
  }
  if (i.smoking === 'light') add('smoking', 'Lifestyle', 1.2, 'B', 'Ref 10');
  if (i.smoking === 'heavy') add('smoking', 'Lifestyle', 1.4, 'B', 'Ref 10');
  if (i.alcohol === 'weekly') add('alcohol', 'Lifestyle', 1.2, 'B', 'Refs 9, 23');
  if (i.alcohol === 'daily') add('alcohol', 'Lifestyle', 1.8, 'B', 'Refs 9, 23');
  if (i.caffeine === 'moderate') add('caffeine', 'Lifestyle', 1.15, 'C', 'Ref 22');
  if (i.caffeine === 'high') add('caffeine', 'Lifestyle', 1.35, 'C', 'Ref 22');
  if (i.drugs) add('drugs', 'Lifestyle', 1.5, 'C', 'Ref 9');

  return { factors: F, notes, hcg };
}

/* ---------------------------------------------------------- combination */

function lnTotal(fs: ReadonlyArray<{ oddsRatio: number }>): number {
  return clamp(lnTotalRaw(fs), MIN_LN_OR, MAX_LN_OR);
}

function lnTotalRaw(fs: ReadonlyArray<{ oddsRatio: number }>): number {
  const inc = fs.filter((f) => f.oddsRatio > 1).sort((a, b) => b.oddsRatio - a.oddsRatio);
  const dec = fs.filter((f) => f.oddsRatio < 1);
  let ln = 0;
  inc.forEach((f, idx) => { ln += Math.log(f.oddsRatio) * (idx < FULL_WEIGHT_COUNT ? 1 : OVERLAP_WEIGHT); });
  dec.forEach((f) => { ln += Math.log(f.oddsRatio); });
  return ln;
}

function applyLn(p0: number, ln: number): number {
  return Math.min(MAX_PROBABILITY, expit(logit(clamp(p0, 1e-6, 0.99)) + ln));
}

/* --------------------------------------------------------------- alerts */

function buildAlerts(i: CalculatorInput, ctx: Ctx, hcg: HcgEvaluation | null): { alerts: RiskAlert[]; nonviable: boolean } {
  const alerts: RiskAlert[] = [];
  const gw = ctx.gaWeeks;
  const scanned = i.heartbeat !== 'not_scanned';
  let nonviable = false;

  if (i.bleeding === 'heavy' || i.pain === 'severe') {
    alerts.push({ severity: 'emergency', title: 'HOME.ALERTS.EMERGENCY.TITLE',
      message: 'HOME.ALERTS.EMERGENCY.MESSAGE' });
  } else if (i.pain === 'moderate' && i.location !== 'confirmed') {
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.PAIN_LOCATION.TITLE',
      message: 'HOME.ALERTS.PAIN_LOCATION.MESSAGE' });
  }
  if (i.location === 'not_confirmed' && (i.bleeding !== 'none' || i.pain !== 'none')) {
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.UNKNOWN_LOCATION.TITLE',
      message: 'HOME.ALERTS.UNKNOWN_LOCATION.MESSAGE' });
  }

  // Ultrasound viability criteria (SRU 2013)
  if (i.heartbeat === 'not_seen' && isNum(i.crl) && i.crl >= 7) {
    nonviable = true;
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.NONVIABLE_CRL.TITLE',
      message: 'HOME.ALERTS.NONVIABLE_CRL.MESSAGE' });
  }
  if (i.embryo === 'not_seen' && i.heartbeat !== 'seen' && isNum(i.msd) && i.msd >= 25) {
    nonviable = true;
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.NONVIABLE_SAC.TITLE',
      message: 'HOME.ALERTS.NONVIABLE_SAC.MESSAGE' });
  }
  if (!nonviable) {
    if (i.heartbeat === 'not_seen' && isNum(i.crl) && i.crl < 7) {
      alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.SUSPICIOUS.TITLE',
        message: 'HOME.ALERTS.SUSPICIOUS_CRL.MESSAGE' });
    }
    if (i.embryo === 'not_seen' && i.heartbeat !== 'seen' && isNum(i.msd) && i.msd >= 16 && i.msd < 25) {
      alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.SUSPICIOUS.TITLE',
        message: 'HOME.ALERTS.SUSPICIOUS_SAC.MESSAGE' });
    }
    if (i.heartbeat === 'not_seen' && gw >= 7 && !isNum(i.crl)) {
      alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.NO_HEARTBEAT_7W.TITLE',
        message: 'HOME.ALERTS.NO_HEARTBEAT_7W.MESSAGE' });
    }
    if (i.heartbeat === 'not_seen' && gw < 6.43) {
      alerts.push({ severity: 'info', title: 'HOME.ALERTS.EARLY_HEARTBEAT.TITLE',
        message: 'HOME.ALERTS.EARLY_HEARTBEAT.MESSAGE' });
    }
  }
  if (hcg && (hcg.status === 'falling' || hcg.status === 'plateau')) {
    alerts.push({ severity: 'urgent', title: hcg.status === 'falling' ? 'HOME.ALERTS.HCG_FALLING.TITLE' : 'HOME.ALERTS.HCG_PLATEAU.TITLE', message: hcg.message, messageParams: hcg.params });
  } else if (hcg && hcg.status === 'slow') {
    alerts.push({ severity: 'info', title: 'HOME.ALERTS.HCG_SLOW.TITLE', message: hcg.message, messageParams: hcg.params });
  }
  if (i.heartbeat === 'seen' && isNum(i.hr) && i.hr < 100) {
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.SLOW_HEART_RATE.TITLE',
      message: 'HOME.ALERTS.SLOW_HEART_RATE.MESSAGE', messageParams: { rate: i.hr } });
  }
  if (i.heartbeat === 'seen' && gw < 5.5) {
    alerts.push({ severity: 'info', title: 'HOME.ALERTS.CHECK_DATES.TITLE',
      message: 'HOME.ALERTS.CHECK_DATES.MESSAGE' });
  }
  if (i.priorMiscarriages >= 2) {
    alerts.push({ severity: 'info', title: 'HOME.ALERTS.RECURRENT_LOSS.TITLE',
      message: 'HOME.ALERTS.RECURRENT_LOSS.MESSAGE' });
  }
  if (i.aps === 'untreated') {
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.APS_UNTREATED.TITLE',
      message: 'HOME.ALERTS.APS_UNTREATED.MESSAGE' });
  }
  if (i.syphilis) {
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.SYPHILIS.TITLE', message: 'HOME.ALERTS.SYPHILIS.MESSAGE' });
  }
  if (i.thyroid === 'hypo_untreated' || i.thyroid === 'hyper_untreated') {
    alerts.push({ severity: 'info', title: 'HOME.ALERTS.THYROID.TITLE', message: 'HOME.ALERTS.THYROID.MESSAGE' });
  }
  if (i.teratogenic) {
    alerts.push({ severity: 'urgent', title: 'HOME.ALERTS.MEDICATION.TITLE', message: 'HOME.ALERTS.MEDICATION.MESSAGE' });
  }
  if (i.dating === 'lmp' && i.conception === 'natural') {
    alerts.push({ severity: 'info', title: 'HOME.ALERTS.DATING.TITLE', message: 'HOME.ALERTS.DATING.MESSAGE' });
  }
  return { alerts, nonviable };
}

/* ----------------------------------------------------------- completeness */

function completeness(i: CalculatorInput): { answered: number; total: number } {
  const checks: boolean[] = [
    isNum(i.partnerAge), i.spermDfi !== 'unknown', i.thyroid !== 'unknown', i.diabetes !== 'unknown',
    i.aps !== 'unknown', i.uterine !== 'unknown', i.location !== 'unknown', i.embryo !== 'unknown',
    i.heartbeat !== 'seen' || isNum(i.hr), isNum(i.crl), i.yolkSac !== 'unknown', i.hematoma !== 'unknown',
    isNum(i.hcg1) && isNum(i.hcg2) && isNum(i.hcgHours), isNum(i.progesterone), i.nausea !== 'unknown',
    isNum(i.heightCm) && isNum(i.weightKg), i.smoking !== 'unknown', i.alcohol !== 'unknown', i.caffeine !== 'unknown',
  ];
  return { answered: checks.filter(Boolean).length, total: checks.length };
}

/* ------------------------------------------------------------------ main */

export function calculateRisk(raw: CalculatorInput, mode: Mode): RiskResult {
  const input = mode === 'basic' ? toBasicInput(raw) : raw;
  const issues = validateInput(raw, mode);
  const empty: RiskResult = {
    status: 'invalid', mode, issues, gaDays: 0, gaLabel: '', probability: null, low: null, high: null,
    category: null, categoryLabel: '', referenceRisk: null, baselineRisk: null, ageBaselinePct: null,
    baselineExplanation: '', factors: [], alerts: [], completeness: { answered: 0, total: 0 }, notes: [],
  };
  if (issues.length) return empty;

  const gaDays = (input.weeks as number) * 7 + (input.days as number);
  const gaWeeks = gaDays / 7;
  const ctx: Ctx = { gaDays, gaWeeks };

  const { factors: raws, notes, hcg } = buildFactors(input, ctx);
  const { alerts, nonviable } = buildAlerts(input, ctx, hcg);

  const agePct = ageRiskPct(input);
  const p0Unconditional = baseline(input.heartbeat, gaWeeks, agePct);
  const refPct = interp(AGE_RISK_PCT, REFERENCE_AGE);
  const pRef = baseline(input.heartbeat, gaWeeks, refPct);

  // Scan done, heartbeat not seen, 6+ weeks: replace the baseline with the ultrasound-based floor.
  const floorApplies = input.heartbeat === 'not_seen' && gaWeeks >= HB_FLOOR_FROM_WEEKS;
  const p0 = floorApplies ? Math.max(p0Unconditional, noHeartbeatFloor(gaWeeks)) : p0Unconditional;

  const ln = lnTotal(raws);
  const p = applyLn(p0, ln);

  // Marginal contribution of each factor = risk with all factors − risk without that factor.
  // Attribution is proportional on the (uncapped) log-odds scale, so shares still add up to the
  // total shift even when the overall cap is binding.
  const rawAll = lnTotalRaw(raws);
  const totalShiftPp = (p - p0) * 100;
  const factors: AppliedFactor[] = raws.map((f) => {
    const share = rawAll === 0 ? 0 : (rawAll - lnTotalRaw(raws.filter((x) => x !== f))) / rawAll;
    return { ...f, effectPp: share * totalShiftPp };
  });
  if (floorApplies) {
    factors.push({
      id: 'hb-absent', group: 'HOME.GROUPS.ULTRASOUND',
      label: 'HOME.FACTORS.HB_ABSENT.LABEL',
      detail: gaWeeks < 7 ? 'HOME.FACTORS.HB_ABSENT.DETAIL_EARLY' : 'HOME.FACTORS.HB_ABSENT.DETAIL_LATER',
      oddsRatio: odds(p0) / odds(p0Unconditional), grade: 'B', source: 'Refs 2, 4',
      effectPp: (p0 - p0Unconditional) * 100,
    });
  }
  factors.sort((a, b) => Math.abs(b.effectPp) - Math.abs(a.effectPp));

  // Likely range (≈80%) from evidence-grade uncertainty.
  const incSorted = raws.filter((f) => f.oddsRatio > 1).sort((a, b) => b.oddsRatio - a.oddsRatio);
  let varSum = BASE_SE * BASE_SE + (floorApplies ? GRADE_SE.B * GRADE_SE.B : 0);
  raws.forEach((f) => {
    const idx = incSorted.indexOf(f);
    const w = f.oddsRatio > 1 && idx >= FULL_WEIGHT_COUNT ? OVERLAP_WEIGHT : 1;
    varSum += Math.pow(GRADE_SE[f.grade] * w, 2);
  });
  const se = Math.min(1.0, Math.sqrt(varSum));
  const center = logit(clamp(p, 1e-6, MAX_PROBABILITY));
  const low = expit(center - RANGE_Z * se);
  const high = Math.min(MAX_PROBABILITY, expit(center + RANGE_Z * se));

  const cat = categoryOf(p);
  const baselineExplanation =
    input.heartbeat === 'seen' ? (input.conception === 'donor_egg' ? 'HOME.RESULTS.BASELINE_HEARTBEAT_DONOR' : 'HOME.RESULTS.BASELINE_HEARTBEAT_SELF')
      : input.heartbeat === 'not_scanned' ? 'HOME.RESULTS.BASELINE_NOT_SCANNED'
      : 'HOME.RESULTS.BASELINE_NO_HEARTBEAT';
  const baselineExplanationParams = {
    stage: gaLabel(gaDays),
    residual: interp(HB_RESIDUAL_PCT, gaWeeks).toFixed(1),
    referenceAge: REFERENCE_AGE,
    ageRisk: agePct.toFixed(0),
  };

  if (mode === 'basic') notes.push('HOME.NOTES.BASIC_MODE');
  if (gaWeeks >= 14) notes.push('HOME.NOTES.AFTER_14_WEEKS');

  return {
    status: nonviable ? 'nonviable_criteria' : 'ok',
    mode, issues: [], gaDays, gaLabel: gaLabel(gaDays),
    probability: nonviable ? null : p,
    low: nonviable ? null : low,
    high: nonviable ? null : high,
    category: nonviable ? null : cat.key,
    categoryLabel: nonviable ? '' : cat.label,
    referenceRisk: pRef, baselineRisk: p0, ageBaselinePct: agePct,
    baselineExplanation, baselineExplanationParams, factors, alerts: sortAlerts(alerts),
    completeness: mode === 'advanced' ? completeness(input) : { answered: 0, total: 0 },
    notes,
  };
}

function sortAlerts(a: RiskAlert[]): RiskAlert[] {
  const rank:any = { emergency: 0, urgent: 1, info: 2 } as const;
  return [...a].sort((x:any, y:any) => rank[x.severity] - rank[y.severity]);
}
