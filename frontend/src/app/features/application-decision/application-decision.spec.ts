import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from '../../rage-service/auth.service';
import { ApplicationDecision } from './application-decision';

describe('ApplicationDecision', () => {
  let component: ApplicationDecision;
  let fixture: ComponentFixture<ApplicationDecision>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ApplicationDecision],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'jdoe', password: 'secret' });
    auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: 'EMPLOYEE' });

    fixture = TestBed.createComponent(ApplicationDecision);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('sends the logged-in credentials and shows a 422 message', async () => {
    const page: HTMLElement = fixture.nativeElement;
    const input = page.querySelector<HTMLInputElement>('input[type="number"]')!;
    input.value = '4';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    page.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
    const request = TestBed.inject(HttpTestingController).expectOne('/api/v1/accounts/4/denials');
    expect(request.request.body).toEqual({ username: 'jdoe', password: 'secret' });
    request.flush('Only pending accounts can be changed', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();
    expect(page.querySelector('.error')?.textContent).toContain('Only pending accounts can be changed');
  });
});
