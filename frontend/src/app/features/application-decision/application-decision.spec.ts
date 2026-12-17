import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ApplicationDecision } from './application-decision';

describe('ApplicationDecision', () => {
  let component: ApplicationDecision;
  let fixture: ComponentFixture<ApplicationDecision>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationDecision],
    }).compileComponents();

    fixture = TestBed.createComponent(ApplicationDecision);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
