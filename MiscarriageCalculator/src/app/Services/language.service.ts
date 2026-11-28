
import { Injectable, Inject } from '@angular/core';
import {
  DOCUMENT,
  isPlatformBrowser
} from '@angular/common';
import { PLATFORM_ID } from '@angular/core';
import {
  NavigationEnd,
  Router
} from '@angular/router';
import { filter } from 'rxjs/operators';
import { TranslateService } from '@ngx-translate/core';

export type SupportedLanguage =
  | 'en'
  | 'hi'
  | 'ur'
  | 'ar'
  | 'es'
  | 'zh';

@Injectable({
  providedIn: 'root'
})
export class LanguageService {

  currentLanguage: SupportedLanguage = 'en';

  private readonly supportedLanguages: SupportedLanguage[] = [
    'en', 'hi', 'ur', 'ar', 'es', 'zh'
  ];

  private readonly storageKey = 'pregnancycare-language';

  constructor(
    private translate: TranslateService,
    private router: Router,
    @Inject(DOCUMENT) private document: Document,
    @Inject(PLATFORM_ID) private platformId: object
  ) {
    this.translate.addLangs(this.supportedLanguages);

    // Set language from the current URL on initial load.
    this.syncLanguageWithUrl();

    // Keep the language synchronized with browser navigation.
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe(() => {
        this.syncLanguageWithUrl();
      });
  }

  private getLanguageFromUrl(): SupportedLanguage {
    const segments = this.router.url
      .split('?')[0]
      .split('#')[0]
      .split('/')
      .filter(Boolean);

    const firstSegment = segments[0] as SupportedLanguage;

    return this.supportedLanguages.includes(firstSegment)
      && firstSegment !== 'en'
      ? firstSegment
      : 'en';
  }

  private syncLanguageWithUrl(): void {
    const language = this.getLanguageFromUrl();
    this.applyLanguage(language);
  }

  private applyLanguage(language: SupportedLanguage): void {
    this.currentLanguage = language;

    this.translate.use(language);

    const isRTL = language === 'ur' || language === 'ar';

    this.document.documentElement.lang =
      language === 'zh' ? 'zh-Hans' : language;

    this.document.documentElement.dir = isRTL ? 'rtl' : 'ltr';

    // Keep your existing CSS class if your styles depend on it.
    if (isRTL) {
      this.document.body.classList.add('language-urdu');
    } else {
      this.document.body.classList.remove('language-urdu');
    }

    if (isPlatformBrowser(this.platformId)) {
      try {
        localStorage.setItem(this.storageKey, language);
      } catch {
        // Continue without local storage if browser storage is unavailable.
      }
    }
  }

  changeLanguage(language: SupportedLanguage): void {
    if (!this.supportedLanguages.includes(language)) {
      return;
    }

    const currentTree = this.router.parseUrl(this.router.url);

    const currentSegments =
      currentTree.root.children['primary']?.segments
        .map(segment => segment.path) ?? [];

    // Remove an existing language prefix.
    const firstSegment = currentSegments[0];

    if (
      firstSegment &&
      this.supportedLanguages.includes(firstSegment as SupportedLanguage)
    ) {
      currentSegments.shift();
    }

    // English has no prefix. Other languages use their language code.
    const destinationSegments =
      language === 'en'
        ? currentSegments
        : [language, ...currentSegments];

    const destination = this.router.createUrlTree(
      ['/', ...destinationSegments],
      {
        queryParams: currentTree.queryParams,
        fragment: currentTree.fragment as any
      }
    );

    this.applyLanguage(language);
    this.router.navigateByUrl(destination);
  }
}
