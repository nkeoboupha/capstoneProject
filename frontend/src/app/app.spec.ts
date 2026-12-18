import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { UserType } from './shared/bank';
import { AuthService } from './shared/auth.service';

describe('App', () => {
  const links = async (role?: UserType) => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    if (role) {
      const auth = TestBed.inject(AuthService);
      auth.credentials.set({ username: 'jdoe', password: 'secret' });
      auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: role });
    }
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const page: HTMLElement = fixture.nativeElement;
    return [...page.querySelectorAll('nav a')].map((a) => a.getAttribute('href'));
  };
  const customerLinks = ['/register', '/accounts', '/apply', '/transact', '/transfer'];

  it('offers only Log in and Register until someone logs in', async () => {
    expect(await links()).toEqual(['/login', '/register']);
  });

  it('hides the staff pages from customers', async () => {
    expect(await links('CUSTOMER')).toEqual(customerLinks);
  });

  it('shows the staff pages to EMPLOYEE', async () => {
    expect(await links('EMPLOYEE')).toEqual([...customerLinks, '/applications', '/customers']);
  });

  it('shows the staff pages and Cancel account to ADMIN', async () => {
    expect(await links('ADMIN')).toEqual([...customerLinks, '/applications', '/customers', '/cancel']);
  });
});
