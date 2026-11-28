
import {
  Component,
  Inject,
  PLATFORM_ID,
  Renderer2
} from '@angular/core';

import {
  RouterLink,
  RouterLinkActive
} from '@angular/router';

import {
  DOCUMENT,
  isPlatformBrowser
} from '@angular/common';

import { LanguageService } from '../../Services/language.service';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [
    RouterLinkActive,
    RouterLink,
    TranslatePipe
  ],
  templateUrl: './navbar.component.html',
  styleUrl: './navbar.component.css'
})
export class NavbarComponent {

  title = 'PregnancyCare';

  isMenuOpen = false;

  /**
   * true  = dark/night mode
   * false = light/day mode
   */
  isDarkMode = false;

  private readonly themeStorageKey = 'fixmyspeaker-theme';

  constructor(
    @Inject(DOCUMENT) private readonly document: Document,
    @Inject(PLATFORM_ID) private readonly platformId: object,
    private readonly renderer: Renderer2,
    public languageService: LanguageService
  ) {}

  ngOnInit(): void {
    this.loadTheme();
  }

  /**
   * Generate language-aware URLs.
   *
   * English:  /blogs
   * Hindi:    /hi/blogs
   * Urdu:     /ur/blogs
   * Arabic:   /ar/blogs
   * Spanish:  /es/blogs
   * Chinese:  /zh/blogs
   */
  getLocalizedUrl(path: string): string {

    const language = this.languageService.currentLanguage;

    if (language === 'en') {
      return path ? `/${path}` : '/';
    }

    return path
      ? `/${language}/${path}`
      : `/${language}`;
  }

  /**
   * Change application language.
   */
  onLanguageChange(
    language: 'en' | 'ur' | 'hi' | 'ar' | 'zh' | 'es'
  ): void {

    this.languageService.changeLanguage(language);
  }

  /**
   * Load saved theme when application starts.
   */
  private loadTheme(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    try {

      const savedTheme =
        window.localStorage.getItem(this.themeStorageKey);

      if (savedTheme === 'dark') {
        this.isDarkMode = true;
      } else if (savedTheme === 'light') {
        this.isDarkMode = false;
      } else {
        this.isDarkMode =
          window.matchMedia &&
          window.matchMedia('(prefers-color-scheme: dark)').matches;
      }

      this.applyTheme();

    } catch {

      this.isDarkMode = false;
      this.applyTheme();
    }
  }

  /**
   * Toggle between day and night mode.
   */
  toggleTheme(): void {

    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    this.isDarkMode = !this.isDarkMode;

    this.applyTheme();

    try {
      window.localStorage.setItem(
        this.themeStorageKey,
        this.isDarkMode ? 'dark' : 'light'
      );
    } catch {
      // Ignore localStorage errors.
    }
  }

  /**
   * Apply the theme class to <body>.
   */
  private applyTheme(): void {

    if (this.isDarkMode) {

      this.renderer.addClass(
        this.document.body,
        'theme-dark'
      );

      this.renderer.removeClass(
        this.document.body,
        'theme-light'
      );

    } else {

      this.renderer.addClass(
        this.document.body,
        'theme-light'
      );

      this.renderer.removeClass(
        this.document.body,
        'theme-dark'
      );
    }
  }

  toggleMenu(): void {
    this.isMenuOpen = !this.isMenuOpen;
  }

  closeMenu(): void {
    this.isMenuOpen = false;
  }
}
