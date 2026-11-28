import { Component, EventEmitter, Input, Output, signal, inject } from '@angular/core';
import { REFERENCES, CATEGORY_BANDS } from '../Files/risk-data';
import { AppliedFactor, RiskResult } from '../Files/risk.models';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-results',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    @if (result.status === 'ok' || result.status === 'nonviable_criteria') {
      <div class="results">
        <header class="res-head">
          <h2>{{ 'HOME.CONTENT.RESULTS_TITLE' | translate }}</h2>
          <p class="muted">{{ 'HOME.RESULTS.RESULT_SUBTITLE_PREFIX' | translate }}<strong>{{ result.gaLabel }}</strong> {{ 'HOME.RESULTS.ONWARDS' | translate }} ({{ (result.mode === 'advanced' ? 'HOME.RESULTS.ADVANCED' : 'HOME.RESULTS.BASIC') | translate }} {{ 'HOME.RESULTS.MODE' | translate }})</p>
        </header>

        @for (a of result.alerts; track $index) {
          <div [class]="'alert ' + a.severity" role="alert">
            <strong>{{ a.title | translate:a.titleParams }}</strong>
            <p>{{ a.message | translate:a.messageParams }}</p>
          </div>
        }

        @if (result.status === 'nonviable_criteria') {
          <div class="card big-card">
            <h3>{{ 'HOME.CONTENT.NO_PERCENTAGE' | translate }}</h3>
            <p>{{ 'HOME.RESULTS.NONVIABLE_EXPLANATION' | translate }}</p>
          </div>
        } @else {
          <div class="card big-card" [attr.data-cat]="result.category">
            <div class="big-num">
              <span class="pct">{{ fmt(result.probability!) }}</span>
              <span class="badge" [attr.data-cat]="result.category">{{ result.categoryLabel | translate }} {{ 'HOME.RESULTS.RISK_SUFFIX' | translate }}</span>
            </div>
            <p class="range">{{ 'HOME.RESULTS.LIKELY_RANGE' | translate }} <strong>{{ fmt(result.low!) }} {{ 'HOME.RESULTS.TO' | translate }} {{ fmt(result.high!) }}</strong>
              <span class="muted"> {{ 'HOME.RESULTS.RANGE_NOTE' | translate }}</span></p>

            <div class="meter" role="img" [attr.aria-label]="'HOME.RESULTS.RISK_POSITION' | translate:{ category: (result.categoryLabel | translate) }">
              <div class="bands">
                @for (b of bands; track b.key) { <span [attr.data-cat]="b.key"></span> }
              </div>
              <i class="marker" [style.left.%]="markerPos()"></i>
              <div class="band-labels">
                @for (b of bands; track b.key) { <span>{{ b.label | translate }}</span> }
              </div>
            </div>

            <div class="compare">
              <div><span class="muted">{{ 'HOME.RESULTS.TYPICAL_COMPARISON' | translate:{ age: 30 } }}</span><strong>{{ fmt(result.referenceRisk!) }}</strong></div>
              <div><span class="muted">{{ 'HOME.CONTENT.YOUR_ESTIMATE' | translate }}</span><strong>{{ fmt(result.probability!) }}</strong></div>
            </div>

            <p class="per100"><strong>{{ continueLine() | translate: continueParams() }}</strong></p>
            <div class="dots" aria-hidden="true">
              @for (d of dots(); track $index) { <i [class.lost]="d"></i> }
            </div>
            <p class="muted small">{{ 'HOME.CONTENT.DOT_EXPLANATION' | translate }}</p>
          </div>

          <div class="card">
            <h3>{{ 'HOME.CONTENT.WHAT_MEANS' | translate }}</h3>
            <p>{{ meaning() | translate }}</p>
            <p class="muted">{{ result.baselineExplanation | translate: result.baselineExplanationParams }}</p>
            @for (n of result.notes; track $index) { <p class="muted small">{{ n | translate }}</p> }
          </div>
        }

        @if (result.completeness.total > 0) {
          <div class="card">
            <h3>{{ 'HOME.CONTENT.DATA_COMPLETENESS' | translate }}</h3>
            <div class="progress" role="progressbar" [attr.aria-valuenow]="completePct()" aria-valuemin="0" aria-valuemax="100"><i [style.width.%]="completePct()"></i></div>
            <p class="muted">{{ 'HOME.RESULTS.COMPLETENESS_TEXT' | translate:{ answered: result.completeness.answered, total: result.completeness.total } }}</p>
          </div>
        } @else if (result.mode === 'basic' && result.status === 'ok') {
          <div class="card">
            <h3>{{ 'HOME.CONTENT.MORE_SPECIFIC' | translate }}</h3>
            <p class="muted">{{ 'HOME.CONTENT.BASIC_ADVANCED_NOTE' | translate }}</p>
            <button type="button" class="btn secondary" (click)="switchAdvanced.emit()">{{ 'HOME.RESULTS.SWITCH_ADVANCED' | translate }}</button>
          </div>
        }

        @if (result.status === 'ok') {
          <div class="card">
            <h3>{{ 'HOME.CONTENT.FACTORS_TITLE' | translate }}</h3>
            @if (!result.factors.length) {
              <p class="muted">{{ 'HOME.RESULTS.NO_FACTORS' | translate }}</p>
            } @else {
              <div class="table-wrap">
                <table>
                  <thead><tr><th>{{ 'HOME.RESULTS.FACTOR' | translate }}</th><th>{{ 'HOME.CONTENT.DIRECTION' | translate }}</th><th>{{ 'HOME.CONTENT.ODDS_RATIO' | translate }}</th><th>{{ 'HOME.CONTENT.EFFECT' | translate }}</th><th>{{ 'HOME.CONTENT.EVIDENCE' | translate }}</th></tr></thead>
                  <tbody>
                    @for (f of result.factors; track f.id) {
                      <tr (click)="toggle(f.id)" class="row-click" [class.open]="openId() === f.id">
                        <td><strong>{{ f.label | translate:f.labelParams }}</strong><div class="muted small">{{ f.group | translate }}</div>
                          @if (openId() === f.id) { <div class="detail">{{ f.detail | translate:f.detailParams }} <span class="muted">({{ sourceLabel(f.source) }})</span></div> }
                        </td>
                        <td><span class="dir" [class.up]="f.oddsRatio > 1" [class.down]="f.oddsRatio < 1">{{ (f.oddsRatio > 1 ? 'HOME.RESULTS.INCREASES' : 'HOME.RESULTS.LOWERS') | translate }}</span></td>
                        <td>{{ f.oddsRatio.toFixed(2) }}</td>
                        <td>{{ effect(f) }}</td>
                        <td><span class="grade" [attr.title]="gradeHint(f.grade) | translate">{{ f.grade }}</span></td>
                      </tr>
                    }
                  </tbody>
                </table>
              </div>
              <p class="muted small">{{ 'HOME.CONTENT.TAP_ROW' | translate }}</p>
            }
          </div>
        }

        <div class="card">
          <h3>{{ 'HOME.CONTENT.WHAT_NEXT' | translate }}</h3>
          <ul class="plain">
            <li>{{ 'HOME.RESULTS.NEXT_1' | translate }}</li>
            <li>{{ 'HOME.RESULTS.NEXT_2' | translate }}</li>
            <li><strong>{{ 'HOME.RESULTS.NEXT_3_BOLD' | translate }}</strong> {{ 'HOME.RESULTS.NEXT_3' | translate }}</li>
            <li>{{ 'HOME.RESULTS.NEXT_4' | translate }}</li>
          </ul>
        </div>

        <details class="card method">
          <summary>{{ 'HOME.CONTENT.METHOD' | translate }}</summary>
          <ol>
            <li><strong>{{ 'HOME.RESULTS.METHOD_1_TITLE' | translate }}</strong> {{ 'HOME.RESULTS.METHOD_1' | translate }}</li>
            <li><strong>{{ 'HOME.RESULTS.METHOD_2_TITLE' | translate }}</strong> {{ 'HOME.RESULTS.METHOD_2' | translate }}</li>
            <li><strong>{{ 'HOME.RESULTS.METHOD_3_TITLE' | translate }}</strong> {{ 'HOME.RESULTS.METHOD_3' | translate }}</li>
            <li><strong>{{ 'HOME.RESULTS.METHOD_4_TITLE' | translate }}</strong> {{ 'HOME.RESULTS.METHOD_4' | translate }}</li>
            <li><strong>{{ 'HOME.RESULTS.METHOD_5_TITLE' | translate }}</strong> {{ 'HOME.RESULTS.METHOD_5' | translate }}</li>
          </ol>
          <p class="muted small">{{ 'HOME.RESULTS.METHOD_LIMITS' | translate }}</p>
        </details>


        <details class="card method">
  <summary>{{ 'HOME.CONTENT.REFERENCES' | translate }}</summary>

  <ol class="refs">
    @for (r of refs; track r.id) {
      <li [value]="r.id">
        {{ r.text | translate }}
        <a
          [href]="r.url"
          style="color: blue; text-decoration: underline;"
          target="_blank"
          rel="noopener noreferrer"
        >
          {{ 'HOME.CONTENT.VIEW_STUDY' | translate }}
        </a>
      </li>
    }
  </ol>
</details>

        <div class="actions no-print">
          <button type="button" class="btn ghost" (click)="edit.emit()">{{ 'HOME.CONTENT.EDIT_ANSWERS' | translate }}</button>
          <button type="button" class="btn secondary" (click)="print()">{{ 'HOME.CONTENT.PRINT_PDF' | translate }}</button>
          <button type="button" class="btn secondary" (click)="copy()">{{ copied() ? ('HOME.RESULTS.COPIED' | translate) : ('HOME.RESULTS.COPY_SUMMARY' | translate) }}</button>
          <button type="button" class="btn ghost" (click)="restart.emit()">{{ 'HOME.CONTENT.START_OVER' | translate }}</button>
        </div>
      </div>
    }
  `,
})
export class ResultsComponent {
  private readonly translate = inject(TranslateService);
  @Input({ required: true }) result!: RiskResult;
  @Output() edit = new EventEmitter<void>();
  @Output() restart = new EventEmitter<void>();
  @Output() switchAdvanced = new EventEmitter<void>();

  readonly bands = CATEGORY_BANDS;
  readonly refs = REFERENCES;
  readonly openId = signal<string | null>(null);
  readonly copied = signal(false);

  markerPos(): number {
    const p = this.result?.probability ?? 0;
    let lo = 0;
    for (let i = 0; i < CATEGORY_BANDS.length; i++) {
      const hi = Math.min(1, CATEGORY_BANDS[i].max);
      if (p < hi || i === CATEGORY_BANDS.length - 1) {
        return Math.min(99, (i + (p - lo) / (hi - lo)) * 20);
      }
      lo = hi;
    }
    return 99;
  }

  dots(): boolean[] {
    const n = Math.round((this.result?.probability ?? 0) * 100);
    return Array.from({ length: 100 }, (_, i) => i < n);
  }

  completePct(): number {
    const c = this.result.completeness;
    return c.total ? Math.round((c.answered / c.total) * 100) : 0;
  }

  fmt(p: number): string {
    const v = p * 100;
    if (v < 1) return '<1%';
    if (v < 10) return `${v.toFixed(1)}%`;
    return `${Math.round(v)}%`;
  }

  continueLine(): string {
    const p = this.result.probability ?? 0;
    return p * 100 < 0.5 ? 'HOME.RESULTS.CONTINUE_FEWER_THAN_ONE' : 'HOME.RESULTS.CONTINUE_ABOUT';
  }

  continueParams(): Record<string, number> {
    const n = Math.round((this.result.probability ?? 0) * 100);
    return { loss: n, continue: 100 - n };
  }

  meaning(): string {
    switch (this.result.category) {
      case 'low':
        return 'HOME.RESULTS.MEANING_LOW';
      case 'typical':
        return 'HOME.RESULTS.MEANING_TYPICAL';
      case 'elevated':
        return 'HOME.RESULTS.MEANING_ELEVATED';
      case 'high':
        return 'HOME.RESULTS.MEANING_HIGH';
      default:
        return 'HOME.RESULTS.MEANING_VERY_HIGH';
    }
  }

  effect(f: AppliedFactor): string {
    const v = f.effectPp;
    const a = Math.abs(v);
    const amount = a < 0.1 ? '<0.1' : a < 10 ? a.toFixed(1) : Math.round(a).toString();
    return this.translate.instant('HOME.RESULTS.PERCENTAGE_POINTS', {
      sign: v >= 0 ? '+' : '−',
      amount
    });
  }

  gradeHint(g: string): string {
    return g === 'A' ? 'HOME.RESULTS.STRONG_EVIDENCE' : g === 'B' ? 'HOME.RESULTS.MODERATE_EVIDENCE' : 'HOME.RESULTS.LIMITED_EVIDENCE';
  }

  sourceLabel(source: string): string {
    const match = source.match(/^Refs?\s*(.*)$/);
    if (!match) return source;
    const key = source.startsWith('Refs') ? 'HOME.RESULTS.REFERENCES_PREFIX' : 'HOME.RESULTS.REFERENCE_PREFIX';
    return this.translate.instant(key, { references: match[1] });
  }

  toggle(id: string): void { this.openId.update((o) => (o === id ? null : id)); }

  print(): void { window.print(); }

  async copy(): Promise<void> {
    const r = this.result;
    const lines = [
      this.translate.instant('HOME.RESULTS.COPY_TITLE'),
      this.translate.instant('HOME.RESULTS.COPY_STAGE', { stage: r.gaLabel, mode: this.translate.instant(r.mode === 'advanced' ? 'HOME.OPTIONS.ADVANCED' : 'HOME.OPTIONS.BASIC') }),
      r.status === 'ok'
        ? this.translate.instant('HOME.RESULTS.COPY_ESTIMATE', {
            risk: this.fmt(r.probability!), low: this.fmt(r.low!), high: this.fmt(r.high!),
            category: this.translate.instant(r.categoryLabel)
          })
        : this.translate.instant('HOME.RESULTS.COPY_NONVIABLE'),
      ...r.alerts.map((a: any) => `${this.translate.instant('HOME.RESULTS.COPY_ALERT', { severity: this.translate.instant('HOME.RESULTS.' + a.severity.toUpperCase()) })}: ${this.translate.instant(a.title, a.titleParams)}`),
      ...r.factors.slice(0, 8).map((f: any) => `- ${this.translate.instant(f.label, f.labelParams)}: OR ${f.oddsRatio.toFixed(2)} (${this.effect(f)})`),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    } catch { /* clipboard unavailable */ }
  }
}
