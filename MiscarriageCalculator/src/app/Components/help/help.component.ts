import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-help',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './help.component.html',
  styleUrl: './help.component.css'
})
export class HelpComponent {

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
              'How to Use the Miscarriage Risk Calculator | Help',
              'Get to know the use of the Miscarriage Risk Calculator, enter pregnancy details, choose Basic or Advanced mode, understand risk estimates, and interpret your results.',
              'https://pregnancycare.online/uploads/app-images/pregnancycare.webp',
              '',
              'https://pregnancycare.online/help',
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
                  '@type': 'WebSite',
                  '@id': 'https://pregnancycare.online/#website',
                  'url': 'https://pregnancycare.online/',
                  'name': 'PregnancyCare Online',
                  'publisher': {
                    '@id': 'https://pregnancycare.online/#organization'
                  },
                  'inLanguage': 'en'
                },
                {
                  '@type': 'WebPage',
                  '@id': 'https://pregnancycare.online/help#webpage',
                  'url': 'https://pregnancycare.online/help',
                  'name': 'How to Use the Miscarriage Risk Calculator | Help',
                  'description': 'Get to know the use of the Miscarriage Risk Calculator, enter pregnancy details, choose Basic or Advanced mode, understand risk estimates, and interpret your results.',
                  'inLanguage': 'en',
                  'isPartOf': {
                    '@id': 'https://pregnancycare.online/#website'
                  },
                  'publisher': {
                    '@id': 'https://pregnancycare.online/#organization'
                  },
                  'about': {
                    '@type': 'Thing',
                    'name': 'Using the Miscarriage Risk Calculator'
                  }
                },
                {
                  '@type': 'BreadcrumbList',
                  '@id': 'https://pregnancycare.online/help#breadcrumb',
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
                      'name': 'Help',
                      'item': 'https://pregnancycare.online/help'
                    }
                  ]
                }
              ]
            });
          }

}
