import { Component, Input, forwardRef } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';

export interface Option<T = string> {
  value: T;
  label: string;
  hint?: string;
}

/** Accessible segmented radio group usable with formControlName. */
@Component({
  selector: 'app-option-group',
  standalone: true,
  imports: [TranslatePipe],
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => OptionGroupComponent), multi: true }],
  template: `
    <div class="opt-group" role="radiogroup" [attr.aria-label]="label | translate" [class.stack]="stack">
      @for (o of options; track o.value) {
        <button type="button" class="opt" role="radio"
                [class.active]="o.value === value"
                [attr.aria-checked]="o.value === value"
                [disabled]="disabled"
                (click)="select(o.value)">
          <span>{{ o.label | translate }}</span>
          @if (o.hint) { <small>{{ o.hint | translate }}</small> }
        </button>
      }
    </div>
  `,
})
export class OptionGroupComponent implements ControlValueAccessor {
  @Input({ required: true }) options: ReadonlyArray<Option<any>> = [];
  @Input() label = '';
  @Input() stack = false;
  value: unknown = null;
  disabled = false;
  private onChange: (v: unknown) => void = () => {};
  private onTouched: () => void = () => {};

  select(v: unknown): void {
    if (this.disabled) return;
    this.value = v;
    this.onChange(v);
    this.onTouched();
  }
  writeValue(v: unknown): void { this.value = v; }
  registerOnChange(fn: (v: unknown) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(d: boolean): void { this.disabled = d; }
}
