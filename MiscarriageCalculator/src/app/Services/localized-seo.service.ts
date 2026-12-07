import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { NavigationEnd, Router } from '@angular/router';
import { Meta, Title } from '@angular/platform-browser';
import { TranslateService } from '@ngx-translate/core';
import { filter, startWith, switchMap, take } from 'rxjs/operators';
import { of } from 'rxjs';
@Injectable({
  providedIn: 'root'
})
export class LocalizedSeoService {

   private readonly origin = 'https://pregnancycare.online';

  private readonly languages: any[] = [
    'en', 'hi', 'ur', 'ar', 'es', 'zh'
  ];

  private readonly hreflangCodes: Record<any, string> = {
    en: 'en',
    hi: 'hi',
    ur: 'ur',
    ar: 'ar',
    es: 'es',
    zh: 'zh-Hans'
  };

  private readonly pages: any[] = [
    { key: 'HOME', path: '' },
    { key: 'BLOGS', path: 'blogs' },
    {
      key: 'BLOG_ARTICLE',
      path: 'blogs/how-does-a-miscarriage-risk-calculator-work'
    },
    {
      key: 'BLOG_MISCARRIAGE',
      path: 'blogs/miscarriage-risk-calculator-understanding-your-pregnancy'
    },
    { key: 'ABOUT', path: 'aboutus' },
    { key: 'CONTACT', path: 'contactus' },
    { key: 'FAQS', path: 'faqs' },
    { key: 'HELP', path: 'help' },
    { key: 'PRIVACY', path: 'privacy-policy' },
    { key: 'TERMS', path: 'terms' },
    { key: 'DISCLAIMER', path: 'disclaimer' }
  ];

  constructor(
    private router: Router,
    private translate: TranslateService,
    private title: Title,
    private meta: Meta,
    @Inject(DOCUMENT) private document: Document
  ) {
    this.router.events.pipe(
      filter(event => event instanceof NavigateEvent),
      startWith(null)
    ).subscribe(() => {
      this.updateSeo();
    });
  }

  private updateSeo(): void {

    const url = this.router.url.split('?')[0].split('#')[0];

    const segments = url
      .split('/')
      .filter(Boolean);

    let language: any = 'en';

    if (segments.length && this.languages.includes(segments[0] as any)) {
      language = segments.shift() as any;
    }

    const currentPath = segments.join('/');

    // /miscarriage-calculator is an alias for the homepage.
    const normalizedPath =
      currentPath === 'miscarriage-calculator' ? '' : currentPath;

    const page = this.pages.find(
      item => item.path === normalizedPath
    );

    if (!page) {
      return;
    }

    const canonicalUrl = this.buildUrl(language, page.path);

    // Make sure the correct translation file is active.
    const language$ =
      this.translate.currentLang === language
        ? of(language)
        : this.translate.use(language);

    language$.pipe(
      switchMap(() => this.translate.get([
        `SEO.PAGES.${page.key}.TITLE`,
        `SEO.PAGES.${page.key}.DESCRIPTION`,
        `SEO.PAGES.${page.key}.KEYWORDS`
      ])),
      take(1)
    ).subscribe((seo: any) => {

      const title = seo[`SEO.PAGES.${page.key}.TITLE`];
      const description = seo[`SEO.PAGES.${page.key}.DESCRIPTION`];
      const keywords = seo[`SEO.PAGES.${page.key}.KEYWORDS`];

      // Do not publish untranslated translation keys.
      if (!title || title.startsWith('SEO.') ||
          !description || description.startsWith('SEO.')) {
        console.warn('Missing localized SEO metadata:', language, page.key);
        return;
      }

      this.title.setTitle(title);

      this.meta.updateTag({
        name: 'description',
        content: description
      });

      if (keywords && !keywords.startsWith('SEO.')) {
        this.meta.updateTag({
          name: 'keywords',
          content: keywords
        });
      }

      this.meta.updateTag({
        name: 'robots',
        content: 'index, follow'
      });

      this.meta.updateTag({
        property: 'og:title',
        content: title
      });

      this.meta.updateTag({
        property: 'og:description',
        content: description
      });

      this.meta.updateTag({
        property: 'og:url',
        content: canonicalUrl
      });

      this.meta.updateTag({
        property: 'og:type',
        content: page.key === 'BLOG_ARTICLE' ||  page.key === 'BLOG_MISCARRIAGE'  ? 'article' : 'website'
      });

      this.meta.updateTag({
        name: 'twitter:title',
        content: title
      });

      this.meta.updateTag({
        name: 'twitter:description',
        content: description
      });

      this.updateCanonical(canonicalUrl);
      this.updateHreflang(page.path);
      this.updateDocumentLanguage(language);
      this.updateSchema(
        title,
        description,
        canonicalUrl,
        language
      );
    });
  }

  private buildUrl(language: any, path: string): string {

    if (language === 'en') {
      return path
        ? `${this.origin}/${path}`
        : `${this.origin}/`;
    }

    return path
      ? `${this.origin}/${language}/${path}`
      : `${this.origin}/${language}`;
  }

  private updateCanonical(url: string): void {

    let canonical = this.document.querySelector(
      'link[rel="canonical"]'
    ) as HTMLLinkElement | null;

    if (!canonical) {
      canonical = this.document.createElement('link');
      canonical.setAttribute('rel', 'canonical');
      this.document.head.appendChild(canonical);
    }

    canonical.setAttribute('href', url);
  }

  private updateHreflang(path: string): void {

    // Remove previously generated alternate language links.
    this.document.querySelectorAll(
      'link[data-localized-hreflang="true"]'
    ).forEach(element => element.remove());

    this.languages.forEach(language => {

      const link = this.document.createElement('link');

      link.setAttribute('rel', 'alternate');
      link.setAttribute('hreflang', this.hreflangCodes[language]);
      link.setAttribute('href', this.buildUrl(language, path));
      link.setAttribute('data-localized-hreflang', 'true');

      this.document.head.appendChild(link);
    });

    // English is the fallback version for this site's language set.
    const defaultLink = this.document.createElement('link');

    defaultLink.setAttribute('rel', 'alternate');
    defaultLink.setAttribute('hreflang', 'x-default');
    defaultLink.setAttribute('href', this.buildUrl('en', path));
    defaultLink.setAttribute('data-localized-hreflang', 'true');

    this.document.head.appendChild(defaultLink);
  }

  private updateDocumentLanguage(language: any): void {

    this.document.documentElement.lang =
      this.hreflangCodes[language];

    const isRtl = language === 'ur' || language === 'ar';

    this.document.documentElement.dir = isRtl ? 'rtl' : 'ltr';
  }

  private updateSchema(
    title: string,
    description: string,
    canonicalUrl: string,
    language: any
  ): void {

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'WebPage',
      '@id': `${canonicalUrl}#webpage`,
      'url': canonicalUrl,
      'name': title,
      'description': description,
      'inLanguage': this.hreflangCodes[language],
      'isPartOf': {
        '@type': 'WebSite',
        '@id': `${this.origin}/#website`,
        'name': 'PregnancyCare',
        'url': `${this.origin}/`
      },
      'publisher': {
        '@type': 'Organization',
        'name': 'PregnancyCare',
        'url': `${this.origin}/`
      }
    };

    let script = this.document.getElementById(
      'pregnancycare-localized-schema'
    ) as HTMLScriptElement | null;

    if (!script) {
      script = this.document.createElement('script');
      script.id = 'pregnancycare-localized-schema';
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }

    script.textContent = JSON.stringify(schema);
  }
}
