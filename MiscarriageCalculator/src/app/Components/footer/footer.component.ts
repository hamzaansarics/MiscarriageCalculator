
import { Component } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { RouterLink } from '@angular/router';
import { LanguageService } from '../../Services/language.service';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [
    TranslatePipe,
    RouterLink
  ],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {

  constructor(
    public languageService: LanguageService
  ) {}

  getLocalizedUrl(path: string): string {

    const language = this.languageService.currentLanguage;

    if (language === 'en') {
      return `/${path}`;
    }

    return `/${language}/${path}`;
  }
}
