import { Component, Inject, PLATFORM_ID } from '@angular/core';
import { SeoserviceService } from '../../Services/seoservice.service';
import { isPlatformBrowser } from '@angular/common';
import { TranslatePipe } from '@ngx-translate/core';

@Component({
  selector: 'app-faqs',
  standalone: true,
  imports: [TranslatePipe],
  templateUrl: './faqs.component.html',
  styleUrl: './faqs.component.css'
})
export class FaqsComponent {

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
    'FAQs | Miscarriage Risk Calculator',
    'Explore the answers of common questions about miscarriage risk estimates, pregnancy stages, ultrasound findings, risk categories, calculator results, medical limitations, and pregnancy safety.',
    'https://pregnancycare.online/uploads/app-images/pregnancycare.webp',
    'miscarriage risk calculator FAQs, pregnancy loss questions, miscarriage risk estimates, pregnancy ultrasound findings, pregnancy risk categories, pregnancy calculator help',
    'https://pregnancycare.online/faqs',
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
        '@type': 'FAQPage',
        '@id': 'https://pregnancycare.online/faqs#webpage',
        'url': 'https://pregnancycare.online/faqs',
        'name': 'FAQs | Miscarriage Risk Calculator',
        'description': 'Explore the answers of common questions about miscarriage risk estimates, pregnancy stages, ultrasound findings, risk categories, calculator results, medical limitations, and pregnancy safety.',
        'inLanguage': 'en',
        'isPartOf': {
          '@id': 'https://pregnancycare.online/#website'
        },
        'publisher': {
          '@id': 'https://pregnancycare.online/#organization'
        },
        'mainEntity': [
          {
            '@type': 'Question',
            'name': 'What does the Miscarriage Risk Calculator do?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'It provides an educational statistical estimate of pregnancy loss before 20 weeks, from the pregnancy stage entered. It considers selected pregnancy details, medical and reproductive history, ultrasound findings, tests, and lifestyle factors. It cannot predict an individual outcome.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Is this a medical diagnosis?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'No. It is not a diagnostic tool, medical examination, or substitute for advice from an obstetrician, midwife, or other qualified healthcare professional. Do not use it to confirm miscarriage or rule out ectopic pregnancy.'
            }
          },
          {
            '@type': 'Question',
            'name': 'What is the difference between Basic and Advanced mode?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Basic mode asks core questions, including pregnancy duration, age, ultrasound heartbeat status, bleeding, conception method, and previous miscarriages. Advanced mode adds questions about pregnancy history, partner and genetic factors, medical conditions, infections, ultrasound measurements, blood tests, BMI, and lifestyle.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Which weeks of pregnancy does it cover?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The calculator is designed for pregnancies from 4 weeks through 19 weeks and 6 days. Pregnancies before 4 weeks or from 20 weeks onward are outside the model.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Why does the calculator ask whether a heartbeat was seen?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Ultrasound status affects the statistical starting point. The calculator distinguishes between a heartbeat seen, a scan where a heartbeat was not seen, and no scan yet. Very early scans and uncertain dates can affect interpretation, so scan findings should be reviewed by a clinician.'
            }
          },
          {
            '@type': 'Question',
            'name': 'What do the risk categories mean?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The calculator uses five internal categories: low (less than 5%), typical (5% to less than 15%), elevated (15% to less than 30%), high (30% to less than 50%), and very high (50% or higher). These are calculator-defined statistical categories, not official medical classifications.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Does a low estimate mean everything will be fine?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'No. A low percentage cannot guarantee that a pregnancy will continue. It is a population-based estimate, not an individual prediction.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Does a high estimate mean I will miscarry?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'No. A higher estimate does not mean pregnancy loss is inevitable. Many pregnancies with higher estimated risk continue. Discuss your result with a healthcare professional who can interpret it alongside your scans, blood tests, and full history.'
            }
          },
          {
            '@type': 'Question',
            'name': 'What does the likely range mean?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The lower and upper values are an approximate model-based uncertainty range, described by the calculator as an about-80% interval. It reflects uncertainty in the evidence and model assumptions. It is not a clinically validated confidence interval or a guarantee.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Why are unanswered questions treated as average?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The model needs a value for factors that are not provided. Unanswered optional items are treated as average, and missing information may widen the uncertainty range. A more complete answer set does not make the result a medical diagnosis.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Why might no percentage be shown?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'If entered ultrasound measurements meet the calculator\'s specified published non-viability criteria—such as a crown-rump length of at least 7 mm without a heartbeat, or a mean sac diameter of at least 25 mm without an embryo—the calculator does not show a percentage because it could be misleading. Discuss the scan and measurements with the clinician who performed it and confirm the findings.'
            }
          },
          {
            '@type': 'Question',
            'name': 'What should I do if I have bleeding or pain?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Contact your healthcare professional for advice. Heavy bleeding, severe or one-sided pain, fainting, dizziness, or shoulder-tip pain can signal a serious problem, including ectopic pregnancy. Seek emergency medical help immediately for these symptoms.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Can the calculator rule out an ectopic pregnancy?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'No. It cannot diagnose or rule out ectopic pregnancy. If your pregnancy has not been confirmed inside the uterus and you have pain or bleeding, obtain urgent clinical assessment.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Should I change my medication based on an alert?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'No. Do not stop or change prescribed medication on your own. Contact your prescriber, pharmacist, or pregnancy care team promptly to discuss any medication concern.'
            }
          },
          {
            '@type': 'Question',
            'name': 'What if I have had two or more previous losses?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The calculator may display information about recurrent pregnancy loss evaluation. Discuss your history with your doctor, who can advise whether further assessment or referral is appropriate.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Is miscarriage usually caused by something I did?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Miscarriage is common and is almost never caused by something you did. If you are struggling emotionally, consider speaking with your healthcare team or a qualified support service.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Can I save or share my result?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The results interface includes options to copy a summary and print or save the result as a PDF. Review the summary before sharing it, and remember that it contains sensitive pregnancy information.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Are my answers stored?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The available calculator content does not establish whether answers are stored or transmitted. Please consult the website\'s Privacy Policy for the operator\'s confirmed data-handling practices. Do not enter information you are uncomfortable sharing.'
            }
          },
          {
            '@type': 'Question',
            'name': 'Where can I find the research behind the calculator?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'The calculator includes a Medical Research and References section with links to studies and guidelines. Research findings describe populations and associations; they do not guarantee an individual outcome.'
            }
          },
          {
            '@type': 'Question',
            'name': 'How can I report a problem or ask a question?',
            'acceptedAnswer': {
              '@type': 'Answer',
              'text': 'Use the website Contact Us page. Avoid including unnecessary identifying or detailed medical information in a general enquiry.'
            }
          }
        ]
      },
      {
        '@type': 'BreadcrumbList',
        '@id': 'https://pregnancycare.online/faqs#breadcrumb',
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
            'name': 'FAQs',
            'item': 'https://pregnancycare.online/faqs'
          }
        ]
      }
    ]
  });
}

}
