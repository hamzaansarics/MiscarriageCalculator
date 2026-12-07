import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MiscarriageRiskCalculatorComponent } from './miscarriage-risk-calculator.component';

describe('MiscarriageRiskCalculatorComponent', () => {
  let component: MiscarriageRiskCalculatorComponent;
  let fixture: ComponentFixture<MiscarriageRiskCalculatorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [MiscarriageRiskCalculatorComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MiscarriageRiskCalculatorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
