
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

import {
  AfterViewInit,
  Component,
  ElementRef,
  Inject,
  OnDestroy,
  PLATFORM_ID
} from '@angular/core';
import { SeoserviceService } from '../../../Services/seoservice.service';

declare global {
  interface Window {
    MathJax?: {
      startup?: {
        promise?: Promise<void>;
      };
      typesetPromise?: (
        elements?: HTMLElement[]
      ) => Promise<void>;
      typesetClear?: (
        elements?: HTMLElement[]
      ) => void;
    };
  }
}

@Component({
  selector: 'app-howtouse',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './howtouse.component.html',
  styleUrl: './howtouse.component.css'
})
export class HowtouseComponent implements AfterViewInit, OnDestroy {

  constructor(
    private readonly elementRef: ElementRef<HTMLElement>,
    private seoService: SeoserviceService,
    @Inject(PLATFORM_ID)
    private platformId: object
  ) {}



ngOnInit() {
  if (isPlatformBrowser(this.platformId)) {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  const pageUrl =
    'https://pregnancycare.online/blogs/how-does-a-miscarriage-risk-calculator-work';

  const pageImage =
    'https://pregnancycare.online/uploads/app-images/miscarriage-risk-calculator-how-it-works.webp';

  const pageTitle =
    'How Does a Miscarriage Risk Calculator Work? The Mathematics Explained';

  const pageDescription =
    'Discover how a miscarriage risk calculator estimates pregnancy loss risk using maternal age, gestational age, pregnancy history, ultrasound findings, odds ratios, logistic regression and statistical probability.';

  this.seoService.setMeta(
    pageTitle,
    pageDescription,
    pageImage,
    '',
    pageUrl,
    'index, follow'
  );

  this.seoService.setSchema({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        'url': pageUrl,
        'name': pageTitle,
        'description': pageDescription,
        'isPartOf': {
          '@type': 'WebSite',
          '@id': 'https://pregnancycare.online/#website',
          'url': 'https://pregnancycare.online/',
          'name': 'Pregnancy Care'
        },
        'breadcrumb': {
          '@id': `${pageUrl}#breadcrumb`
        },
        'primaryImageOfPage': {
          '@type': 'ImageObject',
          'url': pageImage
        },
        'mainEntity': {
          '@id': `${pageUrl}#article`
        },
        'inLanguage': 'en'
      },
      {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        'itemListElement': [
          {
            '@type': 'ListItem',
            'position': 1,
            'name': 'Home',
            'item': 'https://pregnancycare.online/'
          },
          {
            '@type': 'ListItem',
            'position': 2,
            'name': 'Blogs',
            'item': 'https://pregnancycare.online/blogs'
          },
          {
            '@type': 'ListItem',
            'position': 3,
            'name': 'How Does a Miscarriage Risk Calculator Work?',
            'item': pageUrl
          }
        ]
      },
      {
        '@type': 'BlogPosting',
        '@id': `${pageUrl}#article`,
        'mainEntityOfPage': {
          '@id': `${pageUrl}#webpage`
        },
        'headline':
          'How Does a Miscarriage Risk Calculator Work? Understanding the Mathematics Behind Your Pregnancy Risk Estimate',
        'description': pageDescription,
        'image': {
          '@type': 'ImageObject',
          'url': pageImage
        },
        'author': {
          '@type': 'Organization',
          'name': 'Pregnancy Care',
          'url': 'https://pregnancycare.online/'
        },
        'publisher': {
          '@type': 'Organization',
          'name': 'Pregnancy Care',
          'url': 'https://pregnancycare.online/'
        },
        'articleSection': 'Pregnancy Health',
        'keywords': [
          'miscarriage risk calculator',
          'how miscarriage risk calculator works',
          'pregnancy loss risk estimate',
          'miscarriage probability calculation',
          'pregnancy risk factors',
          'logistic regression in pregnancy risk',
          'odds ratios in miscarriage risk',
          'pregnancy risk statistics'
        ],
        'inLanguage': 'en',
        'isAccessibleForFree': true
      }
    ]
  });
}



 async ngAfterViewInit(): Promise<void> {
  if (!isPlatformBrowser(this.platformId)) {
    return;
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });

  try {
    // Wait until MathJax is available.
    let attempts = 0;

    while (!window.MathJax?.typesetPromise && attempts < 100) {
      await new Promise(resolve => setTimeout(resolve, 100));
      attempts++;
    }

    const mathJax = window.MathJax;

    if (!mathJax?.typesetPromise) {
      console.error('MathJax failed to load.');
      return;
    }

    await mathJax.startup?.promise;

    await mathJax.typesetPromise([
      this.elementRef.nativeElement
    ]);

  } catch (error) {
    console.error('MathJax rendering failed:', error);
  }
}

  ngOnDestroy(): void {

    // Do not access window during server-side rendering.
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    // Clear MathJax's generated content when the component is destroyed.
    window.MathJax?.typesetClear?.([
      this.elementRef.nativeElement
    ]);
  }
}
