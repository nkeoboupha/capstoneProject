import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../rage-service/auth.service';
import { AccountView } from './account-view';

describe('AccountView', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AccountView>;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'customer1', password: 'password' });
    auth.user.set({ userId: 1, username: 'customer1', fname: 'customer', lname: 'one', userType: 'CUSTOMER' });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AccountView);
    page = fixture.nativeElement;
    fixture.detectChanges();
  });

  afterEach(() => http.verify());

  it('sends the credentials as headers and shows one row per account', async () => {
    const request = http.expectOne('/api/v1/accounts/mine');
    expect(request.request.headers.get('Username')).toBe('customer1');
    expect(request.request.headers.get('Password')).toBe('password');
    request.flush([
      { accountId: 1, status: 'APPROVED', balance: 1250.5, owners: ['customer1'] },
      { accountId: 2, status: 'PENDING', balance: 0, owners: ['customer1', 'customer2'] },
    ]);
    await fixture.whenStable();

    expect(page.querySelectorAll('tbody tr').length).toBe(2);
    expect(page.textContent).toContain('$1,250.50');
    expect(page.textContent).toContain('customer1, customer2');
  });

  it('offers the application page when there are no accounts', async () => {
    http.expectOne('/api/v1/accounts/mine').flush([]);
    await fixture.whenStable();
    expect(page.querySelector('a')?.getAttribute('href')).toBe('/apply');
  });

  it('shows the backend message on a 422', async () => {
    http
      .expectOne('/api/v1/accounts/mine')
      .flush('Invalid username or password', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();
    expect(page.querySelector('.error')?.textContent).toContain('Invalid username or password');
  });
});
