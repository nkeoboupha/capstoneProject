import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { routes } from './app.routes';
import { UserType } from './models/bank';
import { AuthService } from './rage-service/auth.service';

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

  const guarded = ['/accounts', '/apply', '/transact', '/transfer', '/applications', '/customers'];

  it.each(['', '/login', '/nope', ...guarded])('sends a logged-out visit to "%s" to Register', async (url) => {
    expect(await visit(url)).toBe('/register');
  });

  it.each(['/applications', '/customers'])('keeps customers out of %s', async (url) => {
    expect(await visit(url, 'CUSTOMER')).toBe('/accounts');
  });

  it.each<[string, UserType]>([
    ['/applications', 'EMPLOYEE'],
    ['/customers', 'ADMIN'],
    ['/transact', 'CUSTOMER'],
  ])('lets %s load for %s', async (url, role) => {
    expect(await visit(url, role)).toBe(url);
  });
});
