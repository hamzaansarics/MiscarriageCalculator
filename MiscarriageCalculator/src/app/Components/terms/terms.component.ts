import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-terms',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './terms.component.html',
  styleUrl: './terms.component.css'
})
export class TermsComponent {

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
  'Terms & Conditions | Miscarriage Risk Calculator – PregnancyCare Online',
  'Read the Terms and Conditions for using PregnancyCare Online. Understand the rules, limitations, user responsibilities, and important conditions that apply when using our Miscarriage Risk Calculator.',
  'https://pregnancycare.online/uploads/app-images/pregnancycare.webp',
  '',
  'https://pregnancycare.online/terms',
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
      '@id': 'https://pregnancycare.online/terms#webpage',
      'url': 'https://pregnancycare.online/terms',
      'name': 'Terms & Conditions | PregnancyCare Online',
      'description': 'Read the Terms and Conditions for using PregnancyCare Online. Understand the rules, limitations, user responsibilities, and important conditions that apply when using our Miscarriage Risk Calculator.',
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
