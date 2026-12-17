import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../rage-service/auth.service';
import { DepositWithdraw } from './deposit-withdraw';

describe('DepositWithdraw', () => {
  const account = { accountId: 3, status: 'APPROVED', balance: 50, owners: ['jdoe'] };

  const setUp = async () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'jdoe', password: 'secret' });
    auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: 'CUSTOMER' });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DepositWithdraw);
    fixture.detectChanges();
    const load = http.expectOne('/api/v1/accounts/mine');
    expect(load.request.headers.get('Username')).toBe('jdoe');
    load.flush([account]);
    await fixture.whenStable();
    return { http, fixture, page: fixture.nativeElement as HTMLElement };
  };

  it('lists the accounts from /accounts/mine', async () => {
    const { page } = await setUp();
    expect(page.querySelectorAll('option')[1].textContent).toContain('#3');
  });

  it('posts a deposit and shows a plain-text 422 message', async () => {
    const { http, fixture, page } = await setUp();
    fixture.componentInstance.form.patchValue({ accountId: 3, amount: 10 });
    fixture.componentInstance.submit();
    const request = http.expectOne('/api/v1/accounts/3/deposits');
    expect(request.request.body).toEqual({ username: 'jdoe', password: 'secret', amount: 10 });
    request.flush('Account is not approved.', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();
    expect(page.querySelector('.error')?.textContent).toContain('Account is not approved.');
    http.verify();
  });
});
