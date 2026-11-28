import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-aboutus',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './aboutus.component.html',
  styleUrl: './aboutus.component.css'
})
export class AboutusComponent {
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
    'About Us | Miscarriage Risk Calculator',
    'Know about PregnancyCare Online at home and our mission to make pregnancy loss information easier to understand through an educational miscarriage risk calculator.',
    'https://pregnancycare.online/uploads/app-images/pregnancycare.webp',
    '',
    'https://pregnancycare.online/aboutus',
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
        '@type': 'AboutPage',
        '@id': 'https://pregnancycare.online/aboutus#webpage',
        'url': 'https://pregnancycare.online/aboutus',
        'name': 'About Us | Miscarriage Risk Calculator',
        'description': 'Know about PregnancyCare Online at Home and our mission to make pregnancy loss information easier to understand through an educational miscarriage risk calculator.',
        'inLanguage': 'en',
        'isPartOf': {
          '@id': 'https://pregnancycare.online/#website'
        },
        'about': {
          '@id': 'https://pregnancycare.online/#organization'
        },
        'mainEntity': {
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
            'name': 'About Us',
            'item': 'https://pregnancycare.online/aboutus'
          }
        ]
      }
    ]
  });
}
}
