import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { AuthService } from '../rage-service/auth.service';
import { AccountApplication } from './account-application';

describe('AccountApplication', () => {
  let http: HttpTestingController;
  let fixture: ComponentFixture<AccountApplication>;
  let page: HTMLElement;

  beforeEach(async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'customer1', password: 'password' });
    auth.user.set({ userId: 1, username: 'customer1', fname: 'customer', lname: 'one', userType: 'CUSTOMER' });
    http = TestBed.inject(HttpTestingController);
    fixture = TestBed.createComponent(AccountApplication);
    page = fixture.nativeElement;
    await fixture.whenStable();
  });

  afterEach(() => http.verify());

  const click = async (label: string) => {
    const button = [...page.querySelectorAll('button')].find((b) => b.textContent?.includes(label));
    button!.click();
    await fixture.whenStable();
  };

  it('submits a single-owner application with no joint usernames', async () => {
    await click('Submit');
    const request = http.expectOne('/api/v1/accounts');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({
      username: 'customer1',
      password: 'password',
      jointUsernames: [],
    });
    request.flush({ accountId: 7, status: 'PENDING', balance: 0, owners: ['customer1'] });
    await fixture.whenStable();
    expect(page.querySelector('.success')?.textContent).toContain('#7');
  });

  it('sends trimmed joint usernames', async () => {
    await click('Add joint owner');
    const input = page.querySelector('input')!;
    input.value = ' customer2 ';
    input.dispatchEvent(new Event('input'));
    await click('Submit');
    const request = http.expectOne('/api/v1/accounts');
    expect(request.request.body.jointUsernames).toEqual(['customer2']);
    request.flush('User not found', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();
    expect(page.querySelector('.error')?.textContent).toContain('User not found');
  });

  it('does not submit while a joint username is blank', async () => {
    await click('Add joint owner');
    await click('Submit');
    http.expectNone('/api/v1/accounts');
    expect(page.querySelector('.error')).not.toBeNull();
  });
});
