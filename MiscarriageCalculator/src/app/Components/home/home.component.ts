import { Component, computed, Inject, inject, PLATFORM_ID, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { startWith } from 'rxjs';
import {
  Alcohol, Aps, Bleeding, CalculatorInput, Caffeine, Conception, DEFAULT_INPUT, Dating, Dfi, Diabetes,
  Embryo, Fetuses, Heartbeat, Hematoma, Location, Mode, Nausea, Pain, RiskResult, Smoking, Thyroid,
  Uterine, YolkSac,
} from '../../Files/risk.models';
import { bmiOf, calculateRisk, evaluateHcg, validateInput } from '../../Files/risk-engine';
import { FieldComponent } from '../../Files/field.component';
import { Option, OptionGroupComponent } from '../../Files/option-group.component';
import { ResultsComponent } from '../../Files/results.component';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { LanguageService } from '../../Services/language.service';
import { RouterLink } from '@angular/router';

interface StepDef { n: number; title: string; sub: string; }


@Component({
  selector: 'app-home',
  standalone: true,

  imports: [
    CommonModule,
    FormsModule,

    RouterLink,

    ReactiveFormsModule, FormsModule, OptionGroupComponent, FieldComponent, ResultsComponent, TranslatePipe
  ],

  templateUrl: './home.component.html',
  styleUrl: './home.component.css'
})
export class HomeComponent {

 private readonly fb = inject(FormBuilder);

    constructor(
             private seoService:SeoserviceService,
             private languageService:LanguageService,
             @Inject(PLATFORM_ID)
           private platformId: object,
           ) { }


  readonly mode = signal<Mode>('basic');
  readonly step = signal(1);
  readonly attempted = signal(false);
  readonly result = signal<RiskResult | null>(null);
  readonly heightUnit = signal<'cm' | 'ftin'>('cm');
  readonly weightUnit = signal<'kg' | 'lb'>('kg');

  readonly steps: StepDef[] = [
    { n: 1, title: 'HOME.STEPS.PREGNANCY.TITLE', sub: 'HOME.STEPS.PREGNANCY.SUBTITLE' },
    { n: 2, title: 'HOME.STEPS.HISTORY.TITLE', sub: 'HOME.STEPS.HISTORY.SUBTITLE' },
    { n: 3, title: 'HOME.STEPS.PARTNER.TITLE', sub: 'HOME.STEPS.PARTNER.SUBTITLE' },
    { n: 4, title: 'HOME.STEPS.MEDICAL.TITLE', sub: 'HOME.STEPS.MEDICAL.SUBTITLE' },
    { n: 5, title: 'HOME.STEPS.TESTS.TITLE', sub: 'HOME.STEPS.TESTS.SUBTITLE' },
    { n: 6, title: 'HOME.STEPS.LIFESTYLE.TITLE', sub: 'HOME.STEPS.LIFESTYLE.SUBTITLE' },
  ];

  readonly form = this.fb.group({
    weeks: [null as number | null],
    days: [0 as number | null],
    dating: ['lmp' as Dating],
    heartbeat: ['not_scanned' as Heartbeat],
    age: [null as number | null],
    bleeding: ['none' as Bleeding],
    pain: ['none' as Pain],
    conception: ['natural' as Conception],
    donorAge: [null as number | null],
    fetuses: ['single' as Fetuses],
    priorMiscarriages: [0],
    priorLiveBirths: [0],
    priorStillbirth: [false],
    shortInterval: [false],
    partnerAge: [null as number | null],
    spermDfi: ['unknown' as Dfi],
    partnerSmoking: [false],
    chromosomalRearrangement: [false],
    thyroid: ['unknown' as Thyroid],
    diabetes: ['unknown' as Diabetes],
    aps: ['unknown' as Aps],
    uterine: ['unknown' as Uterine],
    pcos: [false], lupus: [false], hypertension: [false], thrombophilia: [false], celiac: [false], teratogenic: [false],
    bv: [false], chlamydia: [false], syphilis: [false], torch: [false], endometritis: [false], fever: [false],
    location: ['unknown' as Location],
    embryo: ['unknown' as Embryo],
    hr: [null as number | null],
    crl: [null as number | null],
    msd: [null as number | null],
    yolkSac: ['unknown' as YolkSac],
    hematoma: ['unknown' as Hematoma],
    hcg1: [null as number | null],
    hcg2: [null as number | null],
    hcgHours: [null as number | null],
    progesterone: [null as number | null],
    nausea: ['unknown' as Nausea],
    heightCm: [null as number | null],
    heightFt: [null as number | null],
    heightIn: [null as number | null],
    weight: [null as number | null],
    smoking: ['unknown' as Smoking],
    alcohol: ['unknown' as Alcohol],
    caffeine: ['unknown' as Caffeine],
    drugs: [false],
  });

  ngOnInit(): void {
    if(isPlatformBrowser(this.platformId)){
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }

  this.seoService.setMeta(
    'Free Miscarriage Risk Calculator – Explore Your Pregnancy Risk',
    'Use our free Miscarriage Risk Calculator to get an educational risk estimate based on your pregnancy stage, medical history, ultrasound findings, and other relevant details.',
    'https://pregnancycare.online/uploads/app-images/pregnancycare.webp',
    '',
    'https://pregnancycare.online/',
    'index, follow'
  );

  this.seoService.setSchema({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://pregnancycare.online/#organization',
        'name': 'PregnancyCare Online',
        'url': 'https://pregnancycare.online/',
        'logo': {
          '@type': 'ImageObject',
          'url': 'https://pregnancycare.online/uploads/app-images/pregnancycare.webp'
        }
      },
      {
        '@type': 'WebSite',
        '@id': 'https://pregnancycare.online/#website',
        'url': 'https://pregnancycare.online/',
        'name': 'PregnancyCare Online',
        'publisher': {
          '@id': 'https://pregnancycare.online/#organization'
        },
        'inLanguage': 'en'
      },
      {
        '@type': 'WebPage',
        '@id': 'https://pregnancycare.online/#webpage',
        'url': 'https://pregnancycare.online/',
        'name': 'Miscarriage Risk Calculator | Pregnancy Loss Risk Estimate',
        'description': 'Take a closer look at the factors associated with pregnancy loss. Use our free Miscarriage Risk Calculator to get an educational risk estimate based on your pregnancy stage, medical history, ultrasound findings, and other relevant details.',
        'inLanguage': 'en',
        'isPartOf': {
          '@id': 'https://pregnancycare.online/#website'
        },
        'publisher': {
          '@id': 'https://pregnancycare.online/#organization'
        },
        'mainEntity': {
          '@type': 'SoftwareApplication',
          '@id': 'https://pregnancycare.online/#calculator',
          'name': 'Miscarriage Risk Calculator',
          'applicationCategory': 'HealthApplication',
          'operatingSystem': 'Any',
          'description': 'This is an educational calculator that provides a statistical estimate of pregnancy loss before 20 weeks using selected pregnancy details, medical and reproductive history, ultrasound findings, tests, and lifestyle factors.',
          'url': 'https://pregnancycare.online/'
        }
      }
    ]
  });
}

  private readonly values = toSignal(this.form.valueChanges.pipe(startWith(this.form.getRawValue())), {
    initialValue: this.form.getRawValue(),
  });

  readonly input = computed<CalculatorInput>(() => {
    const v = this.values() as Record<string, any>;
    let heightCm: number | null = null;
    if (this.heightUnit() === 'cm') heightCm = v['heightCm'] ?? null;
    else if (v['heightFt'] != null) heightCm = (v['heightFt'] * 12 + (v['heightIn'] ?? 0)) * 2.54;
    const weightKg = v['weight'] == null ? null : this.weightUnit() === 'kg' ? v['weight'] : v['weight'] * 0.45359237;
    return { ...DEFAULT_INPUT, ...v, heightCm, weightKg } as CalculatorInput;
  });

  readonly issues = computed(() => validateInput(this.input(), this.mode()));
  readonly bmi = computed(() => bmiOf(this.input().heightCm, this.input().weightKg));
  readonly hcgEval = computed(() => {
    const i = this.input();
    if (i.hcg1 == null && i.hcg2 == null && i.hcgHours == null) return null;
    const ga = i.weeks != null ? i.weeks + (i.days ?? 0) / 7 : null;
    return evaluateHcg(i.hcg1, i.hcg2, i.hcgHours, ga);
  });

  readonly stepIssuesCount = computed(() => this.issues().filter((x) => x.step === this.step()).length);
  readonly currentStep = computed(() => this.steps[this.step() - 1]);
  readonly lastStep = computed(() => (this.mode() === 'basic' ? 1 : 6));
  readonly nextTitle = computed(() => (this.step() < this.lastStep() ? this.steps[this.step()].title : ''));
  readonly bmiCategoryKey = computed(() => {
    const b = this.bmi();
    if (b === null) return '';
    return b < 18.5 ? 'HOME.BMI.UNDERWEIGHT' : b < 25 ? 'HOME.BMI.HEALTHY' : b < 30 ? 'HOME.BMI.OVERWEIGHT' : 'HOME.BMI.OBESITY';
  });

  /* ---------------------------- option lists ---------------------------- */
  readonly heartbeatOpts: Option<Heartbeat>[] = [
    { value: 'seen', label: 'HOME.OPTIONS.YES_SEEN' },
    { value: 'not_seen', label: 'HOME.OPTIONS.SCANNED_NOT_SEEN' },
    { value: 'not_scanned', label: 'HOME.OPTIONS.NO_SCAN' },
  ];
  readonly datingOpts: Option<Dating>[] = [
    { value: 'lmp', label: 'HOME.OPTIONS.LMP' },
    { value: 'ivf', label: 'HOME.OPTIONS.IVF_TRANSFER' },
    { value: 'ultrasound', label: 'HOME.OPTIONS.EARLY_ULTRASOUND' },
  ];
  readonly bleedingOpts: Option<Bleeding>[] = [
    { value: 'none', label: 'HOME.OPTIONS.NONE' },
    { value: 'spotting', label: 'HOME.OPTIONS.LIGHT_SPOTTING' },
    { value: 'moderate', label: 'HOME.OPTIONS.MODERATE' },
    { value: 'heavy', label: 'HOME.OPTIONS.HEAVY', hint: 'HOME.OPTIONS.SOAKING_PADS' },
  ];
  readonly painOpts: Option<Pain>[] = [
    { value: 'none', label: 'HOME.OPTIONS.NONE' },
    { value: 'mild', label: 'HOME.OPTIONS.MILD_CRAMPS' },
    { value: 'moderate', label: 'HOME.OPTIONS.MODERATE' },
    { value: 'severe', label: 'HOME.OPTIONS.SEVERE' },
  ];
  readonly conceptionOpts: Option<Conception>[] = [
    { value: 'natural', label: 'HOME.OPTIONS.NATURAL_CONCEPTION' },
    { value: 'ivf', label: 'HOME.OPTIONS.IVF_ICSI' },
    { value: 'ivf_pgta', label: 'HOME.OPTIONS.IVF_PGTA' },
    { value: 'donor_egg', label: 'HOME.OPTIONS.DONOR_EGG_IVF' },
  ];
  readonly fetusOpts: Option<Fetuses>[] = [
    { value: 'single', label: 'HOME.OPTIONS.ONE_BABY' },
    { value: 'twins', label: 'HOME.OPTIONS.TWINS' },
  ];
  readonly missOpts: Option<number>[] = [
    { value: 0, label: 'HOME.OPTIONS.NONE' }, { value: 1, label: '1' }, { value: 2, label: '2' },
    { value: 3, label: '3' }, { value: 4, label: 'HOME.OPTIONS.FOUR_OR_MORE' },
  ];
  readonly liveOpts: Option<number>[] = [
    { value: 0, label: 'HOME.OPTIONS.NONE' }, { value: 1, label: '1' }, { value: 2, label: 'HOME.OPTIONS.TWO_OR_MORE' },
  ];
  readonly dfiOpts: Option<Dfi>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_TESTED' },
    { value: 'normal', label: 'HOME.OPTIONS.NORMAL_DFI' },
    { value: 'elevated', label: 'HOME.OPTIONS.ELEVATED_DFI' },
  ];
  readonly thyroidOpts: Option<Thyroid>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'none', label: 'HOME.OPTIONS.NO_THYROID' },
    { value: 'treated', label: 'HOME.OPTIONS.TREATED_STABLE' },
    { value: 'tpo_positive', label: 'HOME.OPTIONS.TPO_NORMAL' },
    { value: 'hypo_untreated', label: 'HOME.OPTIONS.UNDERACTIVE_UNTREATED' },
    { value: 'hyper_untreated', label: 'HOME.OPTIONS.OVERACTIVE_UNTREATED' },
  ];
  readonly diabetesOpts: Option<Diabetes>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'none', label: 'HOME.OPTIONS.NO_DIABETES' },
    { value: 'controlled', label: 'HOME.OPTIONS.HBA1C_CONTROLLED' },
    { value: 'moderate', label: 'HOME.OPTIONS.HBA1C_MODERATE' },
    { value: 'poor', label: 'HOME.OPTIONS.HBA1C_POOR' },
  ];
  readonly apsOpts: Option<Aps>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_TESTED' },
    { value: 'none', label: 'HOME.OPTIONS.TESTED_NEGATIVE' },
    { value: 'treated', label: 'HOME.OPTIONS.POSITIVE_TREATED' },
    { value: 'untreated', label: 'HOME.OPTIONS.POSITIVE_UNTREATED' },
  ];
  readonly uterineOpts: Option<Uterine>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_ASSESSED' },
    { value: 'none', label: 'HOME.OPTIONS.NORMAL_UTERUS' },
    { value: 'septate', label: 'HOME.OPTIONS.SEPTATE_UTERUS' },
    { value: 'other_congenital', label: 'HOME.OPTIONS.UTERINE_VARIANTS' },
    { value: 'submucosal_fibroid', label: 'HOME.OPTIONS.SUBMUCOSAL_FIBROID' },
    { value: 'adhesions', label: 'HOME.OPTIONS.ADHESIONS' },
    { value: 'adenomyosis', label: 'HOME.OPTIONS.ADENOMYOSIS_ENDOMETRIOSIS' },
  ];
  readonly locationOpts: Option<Location>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'confirmed', label: 'HOME.OPTIONS.SEEN_IN_UTERUS' },
    { value: 'not_confirmed', label: 'HOME.OPTIONS.NOT_CONFIRMED' },
  ];
  readonly embryoOpts: Option<Embryo>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'seen', label: 'HOME.OPTIONS.EMBRYO_SEEN' },
    { value: 'not_seen', label: 'HOME.OPTIONS.SAC_ONLY' },
  ];
  readonly yolkOpts: Option<YolkSac>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'normal', label: 'HOME.OPTIONS.NORMAL' },
    { value: 'abnormal', label: 'HOME.OPTIONS.ABNORMAL_YOLK' },
    { value: 'not_seen', label: 'HOME.OPTIONS.NOT_SEEN' },
  ];
  readonly hematomaOpts: Option<Hematoma>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'none', label: 'HOME.OPTIONS.NONE' },
    { value: 'small', label: 'HOME.OPTIONS.SMALL' },
    { value: 'moderate', label: 'HOME.OPTIONS.MODERATE' },
    { value: 'large', label: 'HOME.OPTIONS.LARGE' },
  ];
  readonly nauseaOpts: Option<Nausea>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'present', label: 'HOME.OPTIONS.YES_NAUSEA' },
    { value: 'absent', label: 'HOME.OPTIONS.NO_NAUSEA' },
  ];
  readonly smokingOpts: Option<Smoking>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.PREFER_NOT_TO_SAY' },
    { value: 'none', label: 'HOME.OPTIONS.NON_SMOKER' },
    { value: 'light', label: 'HOME.OPTIONS.ONE_TO_NINE_DAY' },
    { value: 'heavy', label: 'HOME.OPTIONS.TEN_PLUS_DAY' },
  ];
  readonly alcoholOpts: Option<Alcohol>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.PREFER_NOT_TO_SAY' },
    { value: 'none', label: 'HOME.OPTIONS.NONE' },
    { value: 'occasional', label: 'HOME.OPTIONS.RARELY_ALCOHOL' },
    { value: 'weekly', label: 'HOME.OPTIONS.ONE_TO_SIX_WEEK' },
    { value: 'daily', label: 'HOME.OPTIONS.DAILY_OR_MORE' },
  ];
  readonly caffeineOpts: Option<Caffeine>[] = [
    { value: 'unknown', label: 'HOME.OPTIONS.NOT_SURE' },
    { value: 'low', label: '< 200 mg', hint: 'HOME.OPTIONS.COFFEE_CUPS' },
    { value: 'moderate', label: '200–299 mg' },
    { value: 'high', label: '≥ 300 mg', hint: 'HOME.OPTIONS.THREE_PLUS_COFFEE' },
  ];
  readonly heightUnitOpts: Option<'cm' | 'ftin'>[] = [{ value: 'cm', label: 'HOME.OPTIONS.CM' }, { value: 'ftin', label: 'HOME.OPTIONS.FT_IN' }];
  readonly weightUnitOpts: Option<'kg' | 'lb'>[] = [{ value: 'kg', label: 'HOME.OPTIONS.KG' }, { value: 'lb', label: 'HOME.OPTIONS.LB' }];
  readonly modeOpts: Option<Mode>[] = [
    { value: 'basic', label: 'HOME.OPTIONS.BASIC', hint: 'HOME.OPTIONS.BASIC_HINT' },
    { value: 'advanced', label: 'HOME.OPTIONS.ADVANCED', hint: 'HOME.OPTIONS.ADVANCED_HINT' },
  ];

  readonly infections: { key: string; label: string }[] = [
    { key: 'bv', label: 'HOME.INFECTION_OPTIONS.BV' },
    { key: 'chlamydia', label: 'HOME.INFECTION_OPTIONS.CHLAMYDIA' },
    { key: 'syphilis', label: 'HOME.INFECTION_OPTIONS.SYPHILIS' },
    { key: 'torch', label: 'HOME.INFECTION_OPTIONS.TORCH' },
    { key: 'endometritis', label: 'HOME.INFECTION_OPTIONS.ENDOMETRITIS' },
    { key: 'fever', label: 'HOME.INFECTION_OPTIONS.FEVER' },
  ];
  readonly conditions: { key: string; label: string }[] = [
    { key: 'pcos', label: 'HOME.CONDITIONS.PCOS' },
    { key: 'lupus', label: 'HOME.CONDITIONS.LUPUS' },
    { key: 'hypertension', label: 'HOME.CONDITIONS.HYPERTENSION' },
    { key: 'thrombophilia', label: 'HOME.CONDITIONS.THROMBOPHILIA' },
    { key: 'celiac', label: 'HOME.CONDITIONS.CELIAC' },
    { key: 'teratogenic', label: 'HOME.CONDITIONS.TERATOGENIC' },
  ];

  /* ------------------------------- actions ------------------------------- */
  setMode(m: Mode): void {
    this.mode.set(m);
    this.step.set(1);
    this.attempted.set(false);
    this.result.set(null);
  }

  setHeightUnit(u: 'cm' | 'ftin'): void { this.heightUnit.set(u); }
  setWeightUnit(u: 'kg' | 'lb'): void { this.weightUnit.set(u); }

  err(field: string): string {
    if (!this.attempted()) return '';
    return this.issues().find((x) => x.field === field)?.message ?? '';
  }

  private stepIssues(n: number) {
    return this.issues().filter((x) => x.step === n);
  }

  next(): void {
    this.attempted.set(true);
    if (this.stepIssues(this.step()).length) { this.scrollTop(); return; }
    if (this.step() < this.lastStep()) {
      this.attempted.set(false);
      this.step.update((s) => s + 1);
      this.scrollTop();
      return;
    }
    this.calculate();
  }

  back(): void {
    this.attempted.set(false);
    this.step.update((s) => Math.max(1, s - 1));
    this.scrollTop();
  }

  goTo(n: number): void {
    if (n < this.step()) { this.attempted.set(false); this.step.set(n); this.scrollTop(); }
  }

  calculate(): void {
    const first = this.issues()[0];
    if (first) { this.step.set(first.step); this.attempted.set(true); this.scrollTop(); return; }
    this.attempted.set(false);
    this.result.set(calculateRisk(this.input(), this.mode()));
    this.scrollTop();
  }

  editAnswers(): void { this.result.set(null); this.scrollTop(); }

  startOver(): void {
    this.form.reset({
      weeks: null, days: 0, dating: 'lmp', heartbeat: 'not_scanned', age: null, bleeding: 'none', pain: 'none',
      conception: 'natural', donorAge: null, fetuses: 'single', priorMiscarriages: 0, priorLiveBirths: 0,
      priorStillbirth: false, shortInterval: false, partnerAge: null, spermDfi: 'unknown', partnerSmoking: false,
      chromosomalRearrangement: false, thyroid: 'unknown', diabetes: 'unknown', aps: 'unknown', uterine: 'unknown',
      pcos: false, lupus: false, hypertension: false, thrombophilia: false, celiac: false, teratogenic: false,
      bv: false, chlamydia: false, syphilis: false, torch: false, endometritis: false, fever: false,
      location: 'unknown', embryo: 'unknown', hr: null, crl: null, msd: null, yolkSac: 'unknown', hematoma: 'unknown',
      hcg1: null, hcg2: null, hcgHours: null, progesterone: null, nausea: 'unknown', heightCm: null, heightFt: null,
      heightIn: null, weight: null, smoking: 'unknown', alcohol: 'unknown', caffeine: 'unknown', drugs: false,
    });
    this.step.set(1);
    this.attempted.set(false);
    this.result.set(null);
    this.scrollTop();
  }

  private scrollTop(): void {
    setTimeout(() => document.getElementById('calc-top')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  getLocalizedUrl(path: string): string {
  const language = this.languageService.currentLanguage;

  if (language === 'en') {
    return `/${path}`;
  }

  return `/${language}/${path}`;
}
 }
