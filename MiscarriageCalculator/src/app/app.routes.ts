
import { Routes } from '@angular/router';
import { HomeComponent } from './Components/home/home.component';

const createPageRoutes = (): Routes => [
  {
    path: 'miscarriage-calculator',
    component: HomeComponent
  },
  {
    path: 'contactus',
    loadComponent: () =>
      import('./Components/contactus/contactus.component')
        .then(m => m.ContactusComponent)
  },
  {
    path: 'aboutus',
    loadComponent: () =>
      import('./Components/aboutus/aboutus.component')
        .then(m => m.AboutusComponent)
  },
  {
    path: 'blogs',
    loadComponent: () =>
      import('./Components/blog/blogs/blogs.component')
        .then(m => m.BlogsComponent)
  },
  {
    path: 'blogs/how-does-a-miscarriage-risk-calculator-work',
    loadComponent: () =>
      import('./Components/blog/howtouse/howtouse.component')
        .then(m => m.HowtouseComponent)
  },
  {
    path: 'blogs/miscarriage-risk-calculator-understanding-your-pregnancy',
    loadComponent: () =>
      import('./Components/blog/miscarriage-risk-calculator/miscarriage-risk-calculator.component')
        .then(m => m.MiscarriageRiskCalculatorComponent)
  },
  {
    path: 'privacy-policy',
    loadComponent: () =>
      import('./Components/privacy-policy/privacy-policy.component')
        .then(m => m.PrivacyPolicyComponent)
  },
  {
    path: 'faqs',
    loadComponent: () =>
      import('./Components/faqs/faqs.component')
        .then(m => m.FaqsComponent)
  },
  {
    path: 'help',
    loadComponent: () =>
      import('./Components/help/help.component')
        .then(m => m.HelpComponent)
  },
  {
    path: 'terms',
    loadComponent: () =>
      import('./Components/terms/terms.component')
        .then(m => m.TermsComponent)
  },
  {
    path: 'disclaimer',
    loadComponent: () =>
      import('./Components/disclaimer/disclaimer.component')
        .then(m => m.DisclaimerComponent)
  }
];

const languages = ['hi', 'ur', 'ar', 'es', 'zh'];

export const routes: Routes = [
  // Default English homepage
  {
    path: '',
    pathMatch: 'full',
    component: HomeComponent
  },

  // Existing English URLs remain unchanged
  ...createPageRoutes(),

  // Other language URLs
  ...languages.map(language => ({
    path: language,
    children: [
      {
        path: '',
        pathMatch: 'full' as const,
        component: HomeComponent
      },
      ...createPageRoutes()
    ]
  })),

  // Replace with a NotFoundComponent when available
  {
    path: '**',
    redirectTo: ''
  }
];
