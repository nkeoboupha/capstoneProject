import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../rage-service/auth.service';
import { Transfer } from './transfer';

describe('Transfer', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<Transfer>;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'customer1', password: 'password' });
    auth.user.set({ userId: 1, username: 'customer1', fname: 'customer', lname: 'one', userType: 'CUSTOMER' });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(Transfer);
    page = fixture.nativeElement;
    fixture.detectChanges();
    http.expectOne('/api/v1/accounts/mine').flush([
      { accountId: 1, status: 'APPROVED', balance: 100, owners: ['customer1'] },
      { accountId: 2, status: 'PENDING', balance: 0, owners: ['customer1'] },
    ]);
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  const fillAndSubmit = async (to: string, amount: string) => {
    const select = page.querySelector('select')!;
    select.selectedIndex = 1;
    select.dispatchEvent(new Event('change'));
    for (const [id, value] of [['to', to], ['amount', amount]]) {
      const input = page.querySelector<HTMLInputElement>('#' + id)!;
      input.value = value;
      input.dispatchEvent(new Event('input'));
    }
    page.querySelector('form')!.dispatchEvent(new Event('submit'));
    await fixture.whenStable();
  };

  it('only offers approved accounts as the source', () => {
    const options = [...page.querySelectorAll('option')].map((o) => o.textContent);
    expect(options.length).toBe(2);
    expect(options[1]).toContain('#1');
  });

  it('posts the transfer and then reloads the balances', async () => {
    await fillAndSubmit('5', '25.50');
    const request = http.expectOne('/api/v1/accounts/1/transfers');
    expect(request.request.body).toEqual({
      username: 'customer1',
      password: 'password',
      accountIdTo: 5,
      amount: 25.5,
    });
    request.flush({ accountId: 1, status: 'APPROVED', balance: 74.5, owners: ['customer1'] });
    http
      .expectOne('/api/v1/accounts/mine')
      .flush([{ accountId: 1, status: 'APPROVED', balance: 74.5, owners: ['customer1'] }]);
    await fixture.whenStable();
    expect(page.querySelector('.success')?.textContent).toContain('$25.50');
    expect(page.textContent).toContain('$74.50');
  });

  it.each([
    ['the same account', '1', '10'],
    ['a zero amount', '5', '0'],
    ['a negative amount', '5', '-5'],
    ['three decimal places', '5', '1.005'],
  ])('blocks %s before calling the backend', async (_case, to, amount) => {
    await fillAndSubmit(to, amount);
    http.expectNone('/api/v1/accounts/1/transfers');
    expect(page.querySelector('.error')).not.toBeNull();
  });

  it('shows the backend message when funds are insufficient', async () => {
    await fillAndSubmit('5', '500');
    http
      .expectOne('/api/v1/accounts/1/transfers')
      .flush('Insufficient funds', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();
    expect(page.querySelector('.error')?.textContent).toContain('Insufficient funds');
  });
});
