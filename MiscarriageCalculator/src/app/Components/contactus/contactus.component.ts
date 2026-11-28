import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { FormsModule } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-contactus',
  standalone: true,
  imports: [FormsModule,CommonModule,TranslatePipe],
  templateUrl: './contactus.component.html',
  styleUrl: './contactus.component.css'
})
export class ContactusComponent {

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
    'Contact Us | PregnancyCare Online',
    'Contact our PregnancyCare Online team for any query, feedback, or support regarding our Miscarriage Risk Calculator and pregnancy health information.',
    'https://pregnancycare.online/YOUR-ACTUAL-LOGO-PATH.webp',
    '',
    'https://pregnancycare.online/contact',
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
        '@type': 'ContactPage',
        '@id': 'https://pregnancycare.online/contact#webpage',
        'url': 'https://pregnancycare.online/contact',
        'name': 'Contact Us | PregnancyCare Online',
        'description': 'Get in touch with PregnancyCare Online for questions, feedback, or support regarding our Miscarriage Risk Calculator and pregnancy health information.',
        'inLanguage': 'en',
        'isPartOf': {
          '@id': 'https://pregnancycare.online/#website'
        },
        'publisher': {
          '@id': 'https://pregnancycare.online/#organization'
        },
        'mainEntity': {
          '@id': 'https://pregnancycare.online/#organization'
        }
      },
      {
        '@type': 'BreadcrumbList',
        '@id': 'https://pregnancycare.online/contact#breadcrumb',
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
            'name': 'Contact Us',
            'item': 'https://pregnancycare.online/contact'
          }
        ]
      }
    ]
  });
}

}
