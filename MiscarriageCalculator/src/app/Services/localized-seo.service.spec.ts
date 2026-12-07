import { TestBed } from '@angular/core/testing';

import { LocalizedSeoService } from './localized-seo.service';

describe('LocalizedSeoService', () => {
  let service: LocalizedSeoService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LocalizedSeoService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
