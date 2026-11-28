import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-disclaimer',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './disclaimer.component.html',
  styleUrl: './disclaimer.component.css'
})
export class DisclaimerComponent {


   constructor(
      private seoService:SeoserviceService,
    @Inject(PLATFORM_ID)
              private platformId: object,
              ) { }


    ngOnInit(): void {

                        if(isPlatformBrowser(this.platformId)){
                    window.scrollTo({ top: 0, behavior: 'smooth' });
    
                  }

  this.seoService.setMeta(
    'Medical Disclaimer | Miscarriage Risk Calculator',
    'Here is the medical disclaimer for PregnancyCare Online with our Miscarriage Risk Calculator. Understand its limitations, educational purpose, and why it does not replace professional medical advice.',
    'https://pregnancycare.online/YOUR-ACTUAL-LOGO-PATH.webp',
    '',
    'https://pregnancycare.online/disclaimer',
    'index, follow'
  );

  this.seoService.setSchema({
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Organization',
        '@id': 'https://pregnancycare.online/#organization',
        'name': 'PregnancyCare Online',
        'url': 'https://pregnancycare.online/',
        'logo': {
          '@type': 'ImageObject',
          'url': 'https://pregnancycare.online/uploads/app-images/pregnancycare.webp'
        }
      },
      {
        '@type': 'WebPage',
        '@id': 'https://pregnancycare.online/disclaimer#webpage',
        'url': 'https://pregnancycare.online/disclaimer',
        'name': 'Medical Disclaimer | Miscarriage Risk Calculator',
        'description':'Here is the medical disclaimer for PregnancyCare Online with our Miscarriage Risk Calculator. Understand its limitations, educational purpose, and why it does not replace professional medical advice.',
        'inLanguage': 'en',
        'isPartOf': {
          '@id': 'https://pregnancycare.online/#website'
        },
        'publisher': {
          '@id': 'https://pregnancycare.online/#organization'
        }
      },
      {
        '@type': 'BreadcrumbList',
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
            'name': 'Disclaimer',
            'item': 'https://pregnancycare.online/disclaimer'
          }
        ]
      }
    ]
  });
}
  
}
