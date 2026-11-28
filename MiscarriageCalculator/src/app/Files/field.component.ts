import { Component, Input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

/** Label + hint + inline error wrapper used by every question. */
@Component({
  selector: 'app-field',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div class="field" [class.has-error]="!!error">
      @if (for) {
        <label class="f-label" [attr.for]="for">{{ label | translate }}</label>
      } @else {
        <div class="f-label">{{ label | translate }}</div>
      }
      @if (hint) { <p class="f-hint">{{ hint | translate }}</p> }
      <ng-content />
      @if (error) { <p class="f-error" role="alert">{{ error | translate }}</p> }
    </div>
  `,
})
export class FieldComponent {
  @Input({ required: true }) label = '';
  @Input() hint = '';
  @Input() error = '';
  @Input() for = '';
}
