import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

@Injectable({
  providedIn: 'root'
})
export class SeoserviceService {

  private readonly siteName = 'NearByMe';
  private readonly defaultImage =
    'https://nearbyme.site/uploads/app-images/nearbymelogo.webp';
  private readonly defaultRobots = 'index, follow';
  private readonly siteOrigin = 'https://nearbyme.site';

  private readonly isBrowser: boolean;

  constructor(
    private readonly title: Title,
    private readonly meta: Meta,
    @Inject(PLATFORM_ID) private readonly platformId: object,
    @Inject(DOCUMENT) private readonly document: Document
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  /**
   * Set SEO metadata for the current Angular route.
   * Safe for both Angular SSR and browser execution.
   */
  setMeta(
    titleText: string,
    descriptionText: string,
    imageUrl?: string,
    keywords?: string | string[] | { keyword: string }[],
    url?: string,
    robots: string = this.defaultRobots
  ): void {

    const pageTitle = titleText?.trim() || this.siteName;
    const description = descriptionText?.trim() || '';

    const canonicalUrl = this.getAbsoluteUrl(
      url || this.getCurrentUrl()
    );

    const absoluteImageUrl = this.getAbsoluteUrl(
      imageUrl || this.defaultImage
    );

    // Page title
    this.title.setTitle(pageTitle);

    // Standard SEO metadata
    this.updateNameTag('description', description);
    this.updateNameTag('robots', robots);
    this.updateNameTag('author', this.siteName);

    // Keywords
    const keywordContent = this.formatKeywords(keywords);

    if (keywordContent) {
      this.updateNameTag('keywords', keywordContent);
    } else {
      this.meta.removeTag("name='keywords'");
    }

    // Open Graph metadata
    this.updatePropertyTag('og:title', pageTitle);
    this.updatePropertyTag('og:description', description);
    this.updatePropertyTag('og:url', canonicalUrl);
    this.updatePropertyTag('og:type', 'website');
    this.updatePropertyTag('og:site_name', this.siteName);
    this.updatePropertyTag('og:image', absoluteImageUrl);
    this.updatePropertyTag('og:image:alt', pageTitle);

    // Twitter Card metadata
    this.updateNameTag('twitter:card', 'summary_large_image');
    this.updateNameTag('twitter:title', pageTitle);
    this.updateNameTag('twitter:description', description);
    this.updateNameTag('twitter:image', absoluteImageUrl);

    // Canonical URL
    // Canonical URL
if (canonicalUrl) {

  this.setCanonicalURL(canonicalUrl);

  // Generate alternate language versions.
  this.setHreflangAlternates(canonicalUrl);
}
  }

  /**
   * Set or update the canonical link.
   * DOCUMENT is provided by Angular and works during SSR.
   */
  setCanonicalURL(url: string): void {
    if (!url?.trim()) {
      return;
    }

    const canonicalUrl = this.getAbsoluteUrl(url);

    if (!canonicalUrl) {
      return;
    }

    const head = this.document.head;

    if (!head) {
      return;
    }

    let link = head.querySelector<HTMLLinkElement>(
      "link[rel='canonical']"
    );

    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }

    link.setAttribute('href', canonicalUrl);
  }

  /**
   * Format keyword input.
   */
  private formatKeywords(
    keywords?: string | string[] | { keyword: string }[]
  ): string {

    if (!keywords) {
      return '';
    }

    if (typeof keywords === 'string') {
      return keywords.trim();
    }

    return keywords
      .map(item => {
        if (typeof item === 'string') {
          return item.trim();
        }

        return item?.keyword?.trim() || '';
      })
      .filter(Boolean)
      .join(', ');
  }

  /**
   * Add or update standard name-based metadata.
   */
  private updateNameTag(name: string, content: string): void {
    this.meta.updateTag(
      { name, content },
      `name='${name}'`
    );
  }

  /**
   * Add or update property-based metadata.
   */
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
   * Get the current page URL without query parameters or fragments.
   *
   * Browser: use the current browser URL.
   * SSR: use Angular's injected DOCUMENT.
   */
  private getCurrentUrl(): string {

    let currentUrl = '';

    if (this.isBrowser) {
      currentUrl =
        this.document.location?.href || this.siteOrigin;
    } else {
      currentUrl =
        this.document.location?.href || this.siteOrigin;
    }

    try {
      const parsedUrl = new URL(currentUrl, this.siteOrigin);

      return `${parsedUrl.origin}${parsedUrl.pathname}`;
    } catch {
      return this.siteOrigin;
    }
  }

  /**
   * Convert relative URLs to absolute URLs.
   * Uses a fixed site origin as a safe fallback during SSR.
   */
  private getAbsoluteUrl(url: string): string {

    if (!url?.trim()) {
      return '';
    }

    try {
      const baseUrl = this.getBaseUrl();

      const parsedUrl = new URL(url, baseUrl);

      // Prevent accidental canonical URLs pointing to an
      // unexpected host when a relative path is supplied.
      return parsedUrl.href;
    } catch {
      return url;
    }
  }

  /**
   * Get the base URL without accessing the global window.
   */
  private getBaseUrl(): string {

    if (this.document.location?.origin) {
      return this.document.location.origin;
    }

    return this.siteOrigin;
  }

  /**
   * Add or update JSON-LD structured data.
   * Uses injected DOCUMENT instead of the global document.
   */
  setSchema(schema: object): void {

    if (!schema || typeof schema !== 'object') {
      return;
    }

    const head = this.document.head;

    if (!head) {
      return;
    }

    const existingScripts = head.querySelectorAll(
      'script[type="application/ld+json"][data-seo-schema]'
    );

    existingScripts.forEach(script => script.remove());

    const script = this.document.createElement('script');

    script.type = 'application/ld+json';
    script.setAttribute('data-seo-schema', 'true');

    try {
      script.textContent = JSON.stringify(schema);
      head.appendChild(script);
    } catch (error) {
      // Avoid breaking page rendering if serialization fails.
      console.error('Unable to generate SEO schema:', error);
    }
  }




private readonly seoLanguages = [
  { code: 'en', hreflang: 'en' },
  { code: 'hi', hreflang: 'hi' },
  { code: 'ur', hreflang: 'ur' },
  { code: 'ar', hreflang: 'ar' },
  { code: 'es', hreflang: 'es' },
  { code: 'zh', hreflang: 'zh-Hans' }
];

/**
 * Generate alternate language URLs for the current page.
 */
private setHreflangAlternates(canonicalUrl: string): void {

  const head = this.document.head;

  if (!head || !canonicalUrl) {
    return;
  }

  let parsedUrl: URL;

  try {
    parsedUrl = new URL(canonicalUrl);
  } catch {
    return;
  }

  const segments = parsedUrl.pathname
    .split('/')
    .filter(Boolean);

  // Remove existing language prefix.
  const supportedCodes = this.seoLanguages.map(
    language => language.code
  );

  if (
    segments.length > 0 &&
    supportedCodes.includes(segments[0])
  ) {
    segments.shift();
  }

  const pagePath = segments.length
    ? '/' + segments.join('/')
    : '';

  // Remove previously generated hreflang tags.
  head.querySelectorAll(
    'link[data-seo-hreflang="true"]'
  ).forEach(link => link.remove());

  // Generate alternate language URLs.
  for (const language of this.seoLanguages) {

    const alternateUrl =
      `${parsedUrl.origin}/${language.code}${pagePath}`;

    const link = this.document.createElement('link');

    link.rel = 'alternate';
    link.hreflang = language.hreflang;
    link.href = alternateUrl;

    link.setAttribute(
      'data-seo-hreflang',
      'true'
    );

    head.appendChild(link);
  }

  // Default language version.
  const defaultLink = this.document.createElement('link');

  defaultLink.rel = 'alternate';
  defaultLink.hreflang = 'x-default';
  defaultLink.href =
    `${parsedUrl.origin}/en${pagePath}`;

  defaultLink.setAttribute(
    'data-seo-hreflang',
    'true'
  );

  head.appendChild(defaultLink);
}

}
