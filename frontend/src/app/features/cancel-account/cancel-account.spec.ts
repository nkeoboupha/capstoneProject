import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { AuthService } from '../../shared/auth.service';
import { Account } from '../../shared/bank';
import { CancelAccount } from './cancel-account';

describe('CancelAccount', () => {
  const empty: Account = { accountId: 2, status: 'APPROVED', balance: 0, owners: ['jdoe'] };
  const funded: Account = { accountId: 3, status: 'APPROVED', balance: 50, owners: ['jdoe', 'asmith'] };
  const pending: Account = { accountId: 4, status: 'PENDING', balance: 0, owners: ['asmith'] };
  const denied: Account = { accountId: 5, status: 'DENIED', balance: 0, owners: ['bob'] };
  const cancelled: Account = { accountId: 6, status: 'CANCELLED', balance: 0, owners: ['bob'] };

  const setUp = async (accounts: Account[] = [funded, empty, pending, denied, cancelled]) => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'admin', password: 'secret' });
    auth.user.set({ userId: 9, username: 'admin', fname: 'Ada', lname: 'Min', userType: 'ADMIN' });
    const http = TestBed.inject(HttpTestingController);
    const fixture = TestBed.createComponent(CancelAccount);
    fixture.detectChanges();
    const load = http.expectOne('/api/v1/accounts');
    expect(load.request.headers.get('Username')).toBe('admin');
    expect(load.request.headers.get('Password')).toBe('secret');
    load.flush(accounts);
    await fixture.whenStable();
    return { http, fixture, page: fixture.nativeElement as HTMLElement };
  };

  const rows = (page: HTMLElement) => [...page.querySelectorAll<HTMLTableRowElement>('tbody tr')];
  const row = (page: HTMLElement, id: number) =>
    rows(page).find((r) => r.cells[0].textContent?.trim() === `#${id}`)!;
  const button = (r: HTMLElement, label: string) =>
    [...r.querySelectorAll('button')].find((b) => b.textContent?.trim() === label)!;

  it('lists only approved and pending accounts, sorted by id', async () => {
    const { http, page } = await setUp();
    expect(rows(page).map((r) => r.cells[0].textContent?.trim())).toEqual(['#2', '#3', '#4']);
    http.verify();
  });

  it('offers Cancel only when the balance is zero', async () => {
    const { page } = await setUp();
    expect(button(row(page, 2), 'Cancel')).toBeTruthy();
    expect(button(row(page, 4), 'Cancel')).toBeTruthy();
    expect(row(page, 3).querySelector('button')).toBeNull();
    expect(row(page, 3).textContent).toContain('Balance must be $0.00');
  });

  it('asks for confirmation and sends nothing if the admin keeps the account', async () => {
    const { http, fixture, page } = await setUp();
    button(row(page, 2), 'Cancel').click();
    await fixture.whenStable();
    expect(row(page, 2).textContent).toContain('Cancel #2?');

    button(row(page, 2), 'Keep').click();
    await fixture.whenStable();
    expect(button(row(page, 2), 'Cancel')).toBeTruthy();
    http.verify();
  });

  it('sends a DELETE with the credentials in the body, then reloads the list', async () => {
    const { http, fixture, page } = await setUp();
    button(row(page, 2), 'Cancel').click();
    await fixture.whenStable();
    button(row(page, 2), 'Yes, cancel').click();

    const request = http.expectOne('/api/v1/accounts/2');
    expect(request.request.method).toBe('DELETE');
    expect(request.request.body).toEqual({ username: 'admin', password: 'secret' });
    request.flush({ ...empty, status: 'CANCELLED' });
    await fixture.whenStable();

    http.expectOne('/api/v1/accounts').flush([funded, { ...empty, status: 'CANCELLED' }, pending]);
    await fixture.whenStable();

    expect(page.querySelector('[role="status"]')?.textContent).toContain('Account #2 has been cancelled.');
    expect(rows(page).map((r) => r.cells[0].textContent?.trim())).toEqual(['#3', '#4']);
    http.verify();
  });

  it('shows the backend message on a 422', async () => {
    const { http, fixture, page } = await setUp();
    button(row(page, 4), 'Cancel').click();
    await fixture.whenStable();
    button(row(page, 4), 'Yes, cancel').click();

    http
      .expectOne('/api/v1/accounts/4')
      .flush('Only admin can cancel accounts', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Only admin can cancel accounts');
    expect(button(row(page, 4), 'Cancel')).toBeTruthy();
    http.verify();
  });

  it('says so when there is nothing to cancel', async () => {
    const { page } = await setUp([denied, cancelled]);
    expect(page.textContent).toContain('There are no open accounts to cancel.');
  });
});
