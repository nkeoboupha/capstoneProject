import { TestBed } from '@angular/core/testing';
import { ApplicationDecisionService } from './application-decision-service';

describe('ApplicationDecisionService', () => {
  let service: ApplicationDecisionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ApplicationDecisionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
