
import { DOCUMENT } from '@angular/common';
import { Inject, Injectable } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { filter, switchMap } from 'rxjs/operators';

type SupportedLanguage = 'en' | 'hi' | 'ur' | 'ar' | 'es' | 'zh';

interface SeoPage {
  key: string;
  translationPrefix: string;
  canonicalPath: string;
}

@Injectable({
  providedIn: 'root'
})
export class SeoserviceService {

  private readonly siteName = 'PregnancyCare';

  private readonly siteOrigin = 'https://pregnancycare.online';
  private readonly origin = 'https://pregnancycare.online';
  private readonly defaultImage ='https://pregnancycare.online/uploads/app-images/pregnancycare.webp';

  private readonly languages: {
    code: SupportedLanguage;
    hreflang: string;
  }[] = [
    { code: 'en', hreflang: 'en' },
    { code: 'hi', hreflang: 'hi' },
    { code: 'ur', hreflang: 'ur' },
    { code: 'ar', hreflang: 'ar' },
    { code: 'es', hreflang: 'es' },
    { code: 'zh', hreflang: 'zh-Hans' }
  ];

  constructor(
    private readonly router: Router,
    private readonly translate: TranslateService,
    private readonly title: Title,
    private readonly meta: Meta,
    @Inject(DOCUMENT) private readonly document: Document
  ) {
    // Apply SEO immediately and whenever the route changes.
    this.updateSeo(this.router.url);

    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd)
      )
      .subscribe((event: NavigationEnd) => {
        this.updateSeo(event.urlAfterRedirects);
      });
  }

  setMeta(
  titleText: string,
  descriptionText: string,
  imageUrl?: string,
  keywords?: string,
  url?: string,
  robots: string = 'index, follow'
): void {
  this.title.setTitle(titleText);

  this.meta.updateTag({
    name: 'description',
    content: descriptionText
  });

  this.meta.updateTag({
    name: 'robots',
    content: robots
  });

  this.meta.updateTag({
    name: 'author',
    content: 'PregnancyCare'
  });

  if (keywords) {
    this.meta.updateTag({
      name: 'keywords',
      content: keywords
    });
  } else {
    this.meta.removeTag('name="keywords"');
  }

  const currentUrl = url || this.getCurrentUrl();
  const image = imageUrl || this.defaultImage;

  this.meta.updateTag({
    property: 'og:title',
    content: titleText
  });

  this.meta.updateTag({
    property: 'og:description',
    content: descriptionText
  });

  this.meta.updateTag({
    property: 'og:image',
    content: image
  });

  this.meta.updateTag({
    property: 'og:url',
    content: currentUrl
  });

  this.meta.updateTag({
    name: 'twitter:card',
    content: 'summary_large_image'
  });

  this.meta.updateTag({
    name: 'twitter:title',
    content: titleText
  });

  this.meta.updateTag({
    name: 'twitter:description',
    content: descriptionText
  });

  this.meta.updateTag({
    name: 'twitter:image',
    content: image
  });

  if (url) {
    this.setCanonicalURL(url);
  }
}

getCurrentUrl(): string {
  const currentUrl = this.router.url.split('?')[0].split('#')[0];

  return `${this.origin}${currentUrl}`;
}

  private updateSeo(url: string): void {

    const routeInfo = this.getRouteInfo(url);

    if (!routeInfo) return;

    const language = routeInfo.language;
    const page = routeInfo.page;

    const keys = [
      `${page.translationPrefix}.TITLE`,
      `${page.translationPrefix}.DESCRIPTION`,
      `${page.translationPrefix}.KEYWORDS`,
      `${page.translationPrefix}.PAGE_NAME`,
      `${page.translationPrefix}.PAGE_DESCRIPTION`
    ];

    this.translate.use(language)
      .pipe(
        switchMap(() => this.translate.get(keys))
      )
      .subscribe(translations => {

        const pageTitle =
          translations[`${page.translationPrefix}.TITLE`] ||
          this.siteName;

        const description =
          translations[`${page.translationPrefix}.DESCRIPTION`] || '';

        const keywords =
          translations[`${page.translationPrefix}.KEYWORDS`] || '';

        const canonicalUrl = this.buildCanonicalUrl(
          language,
          page.canonicalPath
        );

        this.updateDocumentLanguage(language);

        this.title.setTitle(pageTitle);

        this.updateNameTag('description', description);
        this.updateNameTag('robots', 'index, follow');
        this.updateNameTag('author', this.siteName);

        if (keywords) {
          this.updateNameTag('keywords', keywords);
        } else {
          this.meta.removeTag("name='keywords'");
        }

        // Open Graph
        this.updatePropertyTag('og:title', pageTitle);
        this.updatePropertyTag('og:description', description);
        this.updatePropertyTag('og:url', canonicalUrl);
        this.updatePropertyTag('og:type', 'website');
        this.updatePropertyTag('og:site_name', this.siteName);
        this.updatePropertyTag('og:image', this.defaultImage);
        this.updatePropertyTag('og:image:alt', pageTitle);
        this.updatePropertyTag('og:locale', this.getOgLocale(language));

        // Twitter
        this.updateNameTag('twitter:card', 'summary_large_image');
        this.updateNameTag('twitter:title', pageTitle);
        this.updateNameTag('twitter:description', description);
        this.updateNameTag('twitter:image', this.defaultImage);

        this.setCanonicalURL(canonicalUrl);

        this.setHreflangAlternates(page.canonicalPath);
      });
  }

  private getRouteInfo(url: string): {
    language: SupportedLanguage;
    page: SeoPage;
  } | null {

    const pathname = url.split('?')[0].split('#')[0];

    const segments = pathname
      .split('/')
      .filter(Boolean);

    const supportedCodes = this.languages.map(x => x.code);

    let language: SupportedLanguage = 'en';

    if (
      segments.length &&
      supportedCodes.includes(segments[0] as SupportedLanguage)
    ) {
      language = segments.shift() as SupportedLanguage;
    }

    const path = segments.length
      ? '/' + segments.join('/')
      : '';

    // Homepage and calculator alias.
    if (path === '' || path === '/miscarriage-calculator') {
      return {
        language,
        page: {
          key: 'HOME',
          translationPrefix: 'SEO.HOME',
          canonicalPath: ''
        }
      };
    }

    const pages: Record<string, SeoPage> = {

      '/blogs': {
        key: 'BLOGS',
        translationPrefix: 'BLOGS_PAGE.SEO',
        canonicalPath: '/blogs'
      },

      '/blogs/how-does-a-miscarriage-risk-calculator-work': {
        key: 'BLOG_ARTICLE',
        translationPrefix: 'SEO.BLOG_ARTICLE',
        canonicalPath: '/blogs/how-does-a-miscarriage-risk-calculator-work'
      },
      '/blogs/miscarriage-risk-calculator-understanding-your-pregnancy': {
        key: 'BLOG_MISCARRIAGE',
        translationPrefix: 'SEO.BLOG_MISCARRIAGE',
        canonicalPath: '/blogs/miscarriage-risk-calculator-understanding-your-pregnancy'
      },
      '/aboutus': {
        key: 'ABOUT',
        translationPrefix: 'SEO.ABOUT',
        canonicalPath: '/aboutus'
      },

      '/contactus': {
        key: 'CONTACT',
        translationPrefix: 'SEO.CONTACT',
        canonicalPath: '/contactus'
      },

      '/faqs': {
        key: 'FAQS',
        translationPrefix: 'SEO.FAQS',
        canonicalPath: '/faqs'
      },

      '/help': {
        key: 'HELP',
        translationPrefix: 'SEO.HELP',
        canonicalPath: '/help'
      },

      '/privacy-policy': {
        key: 'PRIVACY',
        translationPrefix: 'SEO.PRIVACY',
        canonicalPath: '/privacy-policy'
      },

      '/terms': {
        key: 'TERMS',
        translationPrefix: 'SEO.TERMS',
        canonicalPath: '/terms'
      },

      '/disclaimer': {
        key: 'DISCLAIMER',
        translationPrefix: 'SEO.DISCLAIMER',
        canonicalPath: '/disclaimer'
      }
    };

    const page = pages[path];

    return page ? { language, page } : null;
  }

  private buildCanonicalUrl(
    language: SupportedLanguage,
    pagePath: string
  ): string {

    const localizedPath = language === 'en'
      ? pagePath
      : `/${language}${pagePath}`;

    return `${this.siteOrigin}${localizedPath || '/'}`;
  }

  private updateDocumentLanguage(language: SupportedLanguage): void {

    this.document.documentElement.lang =
      language === 'zh' ? 'zh-Hans' : language;

    const isRTL = language === 'ur' || language === 'ar';

    this.document.documentElement.dir = isRTL ? 'rtl' : 'ltr';

    this.document.body?.classList.toggle('language-urdu', isRTL);
  }

  private getOgLocale(language: SupportedLanguage): string {

    const locales: Record<SupportedLanguage, string> = {
      en: 'en_US',
      hi: 'hi_IN',
      ur: 'ur_PK',
      ar: 'ar',
      es: 'es_ES',
      zh: 'zh_CN'
    };

    return locales[language];
  }

  private setCanonicalURL(url: string): void {

    const head = this.document.head;

    if (!head) return;

    let link = head.querySelector<HTMLLinkElement>(
      "link[rel='canonical']"
    );

    if (!link) {
      link = this.document.createElement('link');
      link.rel = 'canonical';
      head.appendChild(link);
    }

    link.href = url;
  }

  private setHreflangAlternates(pagePath: string): void {

    const head = this.document.head;

    if (!head) return;

    head.querySelectorAll(
      'link[data-seo-hreflang="true"]'
    ).forEach(link => link.remove());

    for (const language of this.languages) {

      const localizedPath = language.code === 'en'
        ? pagePath
        : `/${language.code}${pagePath}`;

      const link = this.document.createElement('link');

      link.rel = 'alternate';
      link.hreflang = language.hreflang;
      link.href = `${this.siteOrigin}${localizedPath || '/'}`;

      link.setAttribute('data-seo-hreflang', 'true');

      head.appendChild(link);
    }

    // English is the default version. Do not add /en.
    const defaultLink = this.document.createElement('link');

    defaultLink.rel = 'alternate';
    defaultLink.hreflang = 'x-default';
    defaultLink.href = `${this.siteOrigin}${pagePath || '/'}`;

    defaultLink.setAttribute('data-seo-hreflang', 'true');

    head.appendChild(defaultLink);
  }

  private updateNameTag(name: string, content: string): void {
    this.meta.updateTag(
      { name, content },
      `name='${name}'`
    );
  }

  private updatePropertyTag(
    property: string,
    content: string
  ): void {
    this.meta.updateTag(
      { property, content },
      `property='${property}'`
    );
  }

  /**
   * Retain this method for page-specific JSON-LD schemas.
   */
  setSchema(schema: object): void {

    if (!schema || typeof schema !== 'object') return;

    const head = this.document.head;

    if (!head) return;

    head.querySelectorAll(
      'script[type="application/ld+json"][data-seo-schema]'
    ).forEach(script => script.remove());

    const script = this.document.createElement('script');

    script.type = 'application/ld+json';
    script.setAttribute('data-seo-schema', 'true');

    try {
      script.textContent = JSON.stringify(schema);
      head.appendChild(script);
    } catch (error) {
      console.error('Unable to generate SEO schema:', error);
    }
  }
}
