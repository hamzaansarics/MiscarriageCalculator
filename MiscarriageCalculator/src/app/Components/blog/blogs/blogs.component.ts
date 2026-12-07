
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { TranslatePipe, TranslateService } from '@ngx-translate/core';

import { SeoserviceService } from '../../../Services/seoservice.service';
import { LanguageService } from '../../../Services/language.service';

@Component({
  selector: 'app-blogs',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    TranslatePipe
  ],
  templateUrl: './blogs.component.html',
  styleUrl: './blogs.component.css'
})
export class BlogsComponent implements OnInit {

  private readonly siteOrigin = 'https://pregnancycare.online';

  constructor(
    private router: Router,
    private seoService: SeoserviceService,
    private translate: TranslateService,
    public languageService: LanguageService,
    @Inject(PLATFORM_ID) private platformId: object
  ) {}

  ngOnInit(): void {

    if (isPlatformBrowser(this.platformId)) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    this.updateSeoMetadata();

    // Update SEO metadata whenever the selected language changes.
    this.translate.onLangChange.subscribe(() => {
      this.updateSeoMetadata();
    });
  }

  /**
   * Generate URLs according to the currently selected language.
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

    const cleanPath = path.replace(/^\/+|\/+$/g, '');

    if (language === 'en') {
      return cleanPath ? `/${cleanPath}` : '/';
    }

    return cleanPath
      ? `/${language}/${cleanPath}`
      : `/${language}`;
  }

  /**
   * Update SEO metadata and structured data.
   */
  private updateSeoMetadata(): void {

    const t = (key: string, params?: object): string =>
      this.translate.instant(key, params);

    const title = t('BLOGS_PAGE.SEO.TITLE');
    const description = t('BLOGS_PAGE.SEO.DESCRIPTION');
    const pageName = t('BLOGS_PAGE.SEO.PAGE_NAME');
    const pageDescription = t('BLOGS_PAGE.SEO.PAGE_DESCRIPTION');
    const blogDescription = t('BLOGS_PAGE.SEO.BLOG_DESCRIPTION');
    const homeLabel = t('BLOGS_PAGE.SEO.HOME');
    const blogsLabel = t('BLOGS_PAGE.SEO.BREADCRUMB_BLOGS');

    // Generate URLs for the currently selected language.
    const pageUrl = `${this.siteOrigin}${this.getLocalizedUrl('blogs')}`;
    const homeUrl = `${this.siteOrigin}${this.getLocalizedUrl('')}`;

    const currentLanguage =
      this.languageService.currentLanguage;

    const schemaLanguage =
      currentLanguage === 'zh'
        ? 'zh-Hans'
        : currentLanguage;

    const imageUrl =
      'https://pregnancycare.online/uploads/app-images/miscarriage-risk-calculator-how-it-works.webp';

    this.seoService.setMeta(
      title,
      description,
      imageUrl,
      '',
      pageUrl,
      'index, follow'
    );

    this.seoService.setSchema({
      "@context": "https://schema.org",
      "@graph": [

        {
          "@type": "WebPage",
          "@id": `${pageUrl}#webpage`,
          "url": pageUrl,
          "name": pageName,
          "description": pageDescription,
          "inLanguage": schemaLanguage,

          "isPartOf": {
            "@type": "WebSite",
            "@id": `${this.siteOrigin}/#website`,
            "url": `${this.siteOrigin}/`,
            "name": "Pregnancy Care"
          },

          "breadcrumb": {
            "@id": `${pageUrl}#breadcrumb`
          },

          "primaryImageOfPage": {
            "@type": "ImageObject",
            "url": imageUrl
          }
        },

        {
          "@type": "BreadcrumbList",
          "@id": `${pageUrl}#breadcrumb`,

          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": homeLabel,
              "item": homeUrl
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": blogsLabel,
              "item": pageUrl
            }
          ]
        },

        {
          "@type": "Blog",
          "@id": `${pageUrl}#blog`,
          "url": pageUrl,
          "name": pageName,
          "description": blogDescription,
          "inLanguage": schemaLanguage,

          "publisher": {
            "@type": "Organization",
            "name": "Pregnancy Care",
            "url": `${this.siteOrigin}/`
          },

          "isPartOf": {
            "@id": `${this.siteOrigin}/#website`
          }
        }

      ]
    });
  }

  selectedType: any = 'Free';
  sortBy: any = 'latest';

  showFilter = false;
  tailwindOnly = false;
  highDownloadsOnly = false;
  filtersApplied = false;

  templates: any[] = [
    {
      id: 1,
      nameKey: 'BLOGS_PAGE.ARTICLES.MISCARRIAGE_CALCULATOR_WORK',
      description:'BLOGS_PAGE.CARD_DESCRIPTION',
      type: 'Free',
      downloads: 831,
      reviews: 0,
      image: 'https://pregnancycare.online/uploads/app-images/miscarriage-risk-calculator-how-it-works.webp',
      category: 'Tailwind',
      dateAdded: 6,
      route: 'blogs/how-does-a-miscarriage-risk-calculator-work'
    },
    {
      id: 2,
      nameKey: 'MIS_CARRIAGE_ARTICLE.TITLE',
      description:'MIS_CARRIAGE_ARTICLE.INTRO',
      type: 'Free',
      downloads: 831,
      reviews: 0,
      image: 'https://pregnancycare.online/uploads/app-images/miscarriage-risk-calculator-understanding-your-pregnancy.webp',
      category: 'Tailwind',
      dateAdded: 6,
      route: 'blogs/miscarriage-risk-calculator-understanding-your-pregnancy'
    }
  ];

  get freeCount(): number {
    return 51;
  }

  get premiumCount(): number {
    return 0;
  }

  get visibleTemplates(): any[] {

    let result = this.templates.filter(
      template => template.type === this.selectedType
    );

    if (this.filtersApplied && this.tailwindOnly) {
      result = result.filter(
        template => template.category === 'Tailwind'
      );
    }

    if (this.filtersApplied && this.highDownloadsOnly) {
      result = result.filter(
        template => template.downloads >= 800
      );
    }

    switch (this.sortBy) {

      case 'downloads':
        result.sort((a, b) => b.downloads - a.downloads);
        break;

      case 'name':
        result.sort((a, b) =>
          this.translate.instant(a.nameKey).localeCompare(
            this.translate.instant(b.nameKey)
          )
        );
        break;

      case 'latest':
      default:
        result.sort((a, b) => b.dateAdded - a.dateAdded);
        break;
    }

    return result;
  }

  setType(type: any): void {
    this.selectedType = type;
  }

  toggleFilter(): void {
    this.showFilter = !this.showFilter;
  }

  applyFilters(): void {
    this.filtersApplied = true;
    this.showFilter = false;
  }

  resetFilters(): void {
    this.tailwindOnly = false;
    this.highDownloadsOnly = false;
    this.filtersApplied = false;
    this.showFilter = false;
  }

  sortTemplates(): void {
    // visibleTemplates automatically updates when sortBy changes.
  }

  /**
   * Open the article in the currently selected language.
   */
  openTemplate(template: any): void {

    if (template.route) {
      this.router.navigateByUrl(
        this.getLocalizedUrl(template.route)
      );
    }
  }
}
