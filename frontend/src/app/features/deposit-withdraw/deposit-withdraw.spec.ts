import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../shared/auth.service';
import { Account, UserType } from '../../shared/bank';
import { DepositWithdraw } from './deposit-withdraw';

describe('DepositWithdraw', () => {
  const account: Account = { accountId: 3, status: 'APPROVED', balance: 50, owners: ['jdoe'] };
  const pending: Account = { accountId: 4, status: 'PENDING', balance: 0, owners: ['jdoe'] };

  const setUp = async (role: UserType = 'CUSTOMER', accounts: Account[] = [account, pending]) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'jdoe', password: 'secret' });
    auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: role });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(DepositWithdraw);
    fixture.detectChanges();
    const load = http.expectOne(role === 'ADMIN' ? '/api/v1/accounts' : '/api/v1/accounts/mine');
    expect(load.request.headers.get('Username')).toBe('jdoe');
    load.flush(accounts);
    await fixture.whenStable();
    return { http, fixture, page: fixture.nativeElement as HTMLElement };
  };

  const listed = (page: HTMLElement) =>
    [...page.querySelectorAll('option')].slice(1).map((o) => o.textContent?.trim());

  it('lists only a customer\'s own approved accounts, from /accounts/mine', async () => {
    const { http, page } = await setUp('CUSTOMER');
    expect(listed(page)).toEqual(['#3 (APPROVED)']);
    http.verify();
  });

  it('lists every approved account for an admin, from /accounts', async () => {
    const other: Account = { accountId: 9, status: 'APPROVED', balance: 5, owners: ['someone'] };
    const { http, page } = await setUp('ADMIN', [account, pending, other]);
    expect(listed(page)).toEqual(['#3 (APPROVED)', '#9 (APPROVED)']);
    http.verify();
  });

  it('shows a message instead of the form when no account is approved', async () => {
    const { page } = await setUp('CUSTOMER', [pending]);
    expect(page.querySelector('form')).toBeNull();
    expect(page.textContent).toContain('no approved account');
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
