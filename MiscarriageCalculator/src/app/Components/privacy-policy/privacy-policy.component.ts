import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-privacy-policy',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './privacy-policy.component.html',
  styleUrl: './privacy-policy.component.css'
})
export class PrivacyPolicyComponent {

   constructor(
      private seoService:SeoserviceService,
    @Inject(PLATFORM_ID)
              private platformId: object,
              ) { }
            
              ngOnInit(){
                  if(isPlatformBrowser(this.platformId)){
                    window.scrollTo({ top: 0, behavior: 'smooth' });
    
                  }
    
      this.seoService.setMeta(
  'Privacy Policy | PregnancyCare Online – Your Privacy Matters',
  'Learn how PregnancyCare Online handles privacy and personal information when you use our Miscarriage Risk Calculator. Read our Privacy Policy to understand information practices, data protection, and your privacy choices.',
  'https://pregnancycare.online/uploads/app-images/pregnancycare.webp',
  '',
  'https://pregnancycare.online/privacy-policy',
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
      '@id': 'https://pregnancycare.online/privacy-policy#webpage',
      'url': 'https://pregnancycare.online/privacy-policy',
      'name': 'Privacy Policy | PregnancyCare Online',
      'description': 'Learn how PregnancyCare Online handles privacy and personal information when you use our Miscarriage Risk Calculator. Read our Privacy Policy to understand information practices, data protection, and your privacy choices.',
      'isPartOf': {
        '@id': 'https://pregnancycare.online/#website'
      },
      'publisher': {
        '@id': 'https://pregnancycare.online/#organization'
      },
      'inLanguage': 'en'
    }
  ]
});
    }
}
