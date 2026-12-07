import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';
import { SeoserviceService } from '../../../Services/seoservice.service';

@Component({
  selector: 'app-miscarriage-risk-calculator',
  standalone: true,
  imports: [FormsModule,CommonModule,TranslatePipe],
  templateUrl: './miscarriage-risk-calculator.component.html',
  styleUrl: './miscarriage-risk-calculator.component.css'
})
export class MiscarriageRiskCalculatorComponent {
 constructor(
    private seoService:SeoserviceService,
            @Inject(PLATFORM_ID)
            private platformId: object,
            ) { }
          

    ngOnInit(): void {
      if (isPlatformBrowser(this.platformId)) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }

      const baseUrl = 'https://pregnancycare.online';
      const pageUrl = `${baseUrl}/blog/miscarriage-risk-calculator-understanding-your-pregnancy`; // TODO: your real blog slug
      const imageUrl = `https://pregnancycare.online/uploads/app-images/miscarriage-risk-calculator-understanding-your-pregnancy.webp`; // TODO: your hero image
      const title = 'Miscarriage Risk Calculator: Risk by Week, Age & Ultrasound';
      const description =
        'Learn how a miscarriage risk calculator estimates pregnancy loss risk using maternal age, gestational week, heartbeat, ultrasound findings and pregnancy history.';

      this.seoService.setMeta(
        title,
        description,
        imageUrl,
        '',
        pageUrl,
        'index, follow'
      );

      this.seoService.setSchema({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': `${baseUrl}/#organization`,
            'name': 'PregnancyCare Online',
            'url': `${baseUrl}/`,
            'logo': {
              '@type': 'ImageObject',
              'url': `${baseUrl}/uploads/app-images/pregnancycare.webp`
            }
          },
          {
            '@type': 'WebPage',
            '@id': `${pageUrl}#webpage`,
            'url': pageUrl,
            'name': title,
            'description': description,
            'inLanguage': 'en',
            'isPartOf': { '@id': `${baseUrl}/#website` },
            'primaryImageOfPage': { '@type': 'ImageObject', 'url': imageUrl },
            'breadcrumb': { '@id': `${pageUrl}#breadcrumb` }
          },
          {
            '@type': 'BlogPosting',
            '@id': `${pageUrl}#article`,
            'mainEntityOfPage': { '@id': `${pageUrl}#webpage` },
            'headline': 'Miscarriage Risk Calculator: Understand Your Pregnancy Loss Risk by Week, Age, and Ultrasound Findings',
            'description': description,
            'image': imageUrl,
            'inLanguage': 'en',
            'datePublished': '2026-12-07', // TODO: actual publish date
            'dateModified': '2026-12-07',  // TODO: update on edits
            'author': { '@id': `${baseUrl}/#organization` },
            'publisher': { '@id': `${baseUrl}/#organization` },
            'about': [
              { '@type': 'MedicalCondition', 'name': 'Miscarriage' }
            ],
            'citation': [
              'https://doi.org/10.1136/bmj.l869',
              'https://www.rcog.org.uk/for-the-public/browse-our-patient-information/recurrent-miscarriage/',
              'https://www.rcog.org.uk/for-the-public/browse-our-patient-information/early-miscarriage/',
              'https://www.nhs.uk/conditions/miscarriage/'
            ]
          },
          {
            '@type': 'FAQPage',
            '@id': `${pageUrl}#faq`,
            'mainEntity': [
              {
                '@type': 'Question',
                'name': 'Is a miscarriage risk calculator accurate?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'Accuracy depends on the research, population data, variables, and statistical methodology used by the calculator. It can provide an educational estimate but cannot accurately predict every individual pregnancy outcome.' }
              },
              {
                '@type': 'Question',
                'name': 'Can I calculate my miscarriage risk by week?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'Yes. Some calculators consider gestational age alongside other variables such as maternal age, pregnancy history, and ultrasound findings. A pregnancy-week estimate should not be treated as a universal percentage.' }
              },
              {
                '@type': 'Question',
                'name': 'Does miscarriage risk decrease after a heartbeat is detected?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'In general, confirming embryonic cardiac activity is a reassuring finding and is associated with a lower subsequent miscarriage probability. The estimate still depends on gestational age, maternal age, and other clinical factors.' }
              },
              {
                '@type': 'Question',
                'name': 'Does maternal age increase miscarriage probability?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'Yes. Research shows that miscarriage probability generally increases with maternal age, especially after the mid-thirties. However, age alone cannot determine the outcome of an individual pregnancy.' }
              },
              {
                '@type': 'Question',
                'name': 'Can a miscarriage calculator detect a missed miscarriage?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'No. A missed miscarriage is diagnosed through clinical assessment and ultrasound criteria. An online calculator cannot determine whether embryonic or fetal development has stopped.' }
              },
              {
                '@type': 'Question',
                'name': 'Can bleeding during early pregnancy mean miscarriage?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'Bleeding can occur for different reasons and does not always mean that a miscarriage has happened. However, bleeding during pregnancy should be discussed with a healthcare professional, particularly if it is accompanied by pain.' }
              },
              {
                '@type': 'Question',
                'name': 'Does a previous miscarriage mean I will miscarry again?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'No. Many people who experience one miscarriage go on to have a healthy pregnancy. Previous pregnancy history can influence statistical risk, but it does not determine the outcome of a future pregnancy.' }
              },
              {
                '@type': 'Question',
                'name': 'What is the difference between miscarriage risk and miscarriage odds?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'Risk or probability describes the chance of an event occurring. Odds compare the probability of the event occurring with the probability of it not occurring. The terms are related but are not mathematically identical.' }
              },
              {
                '@type': 'Question',
                'name': 'Is a pregnancy viability calculator the same as a miscarriage risk calculator?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'Not necessarily. A pregnancy viability assessment focuses on whether a pregnancy is developing and meeting clinical criteria at the time of examination. A miscarriage risk calculator estimates a statistical probability based on selected factors.' }
              },
              {
                '@type': 'Question',
                'name': 'Should I rely on a calculator instead of an ultrasound?',
                'acceptedAnswer': { '@type': 'Answer', 'text': 'No. A calculator cannot replace an ultrasound or a medical examination. If you have concerns about your pregnancy, speak with your healthcare provider.' }
              }
            ]
          },
          {
            '@type': 'BreadcrumbList',
            '@id': `${pageUrl}#breadcrumb`,
            'itemListElement': [
              { '@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': `${baseUrl}/` },
              { '@type': 'ListItem', 'position': 2, 'name': 'Blog', 'item': `${baseUrl}/blog` }, // TODO: remove if no blog index page
              { '@type': 'ListItem', 'position': 3, 'name': 'Miscarriage Risk Calculator', 'item': pageUrl }
            ]
          }
        ]
      });
    }
}
