import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { UserType } from './shared/bank';
import { AuthService } from './shared/auth.service';

describe('routes', () => {
  const visit = async (url: string, role?: UserType) => {
    TestBed.configureTestingModule({
      providers: [provideRouter(routes), provideHttpClient(), provideHttpClientTesting()],
    });
    if (role) {
      const auth = TestBed.inject(AuthService);
      auth.credentials.set({ username: 'jdoe', password: 'secret' });
      auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: role });
    }
    const router = TestBed.inject(Router);
    await router.navigateByUrl(url);
    return router.url;
  };

  const guarded = ['/accounts', '/apply', '/transact', '/transfer', '/applications', '/customers', '/cancel'];

  it.each(['', '/nope', ...guarded])('sends a logged-out visit to "%s" to Login', async (url) => {
    expect(await visit(url)).toBe('/login');
  });

  it.each(['/login', '/register'])('lets a logged-out visitor open %s', async (url) => {
    expect(await visit(url)).toBe(url);
  });

  it.each(['/applications', '/customers', '/cancel'])('keeps customers out of %s', async (url) => {
    expect(await visit(url, 'CUSTOMER')).toBe('/accounts');
  });

  it('keeps employees out of /cancel', async () => {
    expect(await visit('/cancel', 'EMPLOYEE')).toBe('/accounts');
  });

  it.each<[string, UserType]>([
    ['/applications', 'EMPLOYEE'],
    ['/customers', 'ADMIN'],
    ['/transact', 'CUSTOMER'],
    ['/cancel', 'ADMIN'],
  ])('lets %s load for %s', async (url, role) => {
    expect(await visit(url, role)).toBe(url);
  });
});
