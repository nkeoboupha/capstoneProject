import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../shared/auth.service';
import { User } from '../../shared/bank';
import { Login } from './login';

describe('Login', () => {
  const user: User = { userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: 'CUSTOMER' };

  const setUp = async () => {
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()],
    });
    const http = TestBed.inject(HttpTestingController);
    const auth = TestBed.inject(AuthService);
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(Login);
    await fixture.whenStable();
    return { http, auth, navigate, fixture, page: fixture.nativeElement as HTMLElement };
  };

  it('does not call the backend while a field is empty or blank', async () => {
    const { http, fixture, page } = await setUp();
    fixture.componentInstance.form.setValue({ username: '   ', password: '' });
    fixture.componentInstance.submit();
    await fixture.whenStable();
    http.expectNone('/api/v1/users/login');
    expect(page.textContent).toContain('Username is required.');
    expect(page.textContent).toContain('Password is required.');
  });

  it('posts the credentials, stores the user and goes to /accounts', async () => {
    const { http, auth, navigate, fixture } = await setUp();
    fixture.componentInstance.form.setValue({ username: 'jdoe', password: 'secret' });
    fixture.componentInstance.submit();

    const request = http.expectOne('/api/v1/users/login');
    expect(request.request.method).toBe('POST');
    expect(request.request.body).toEqual({ username: 'jdoe', password: 'secret' });
    request.flush(user);
    await fixture.whenStable();

    expect(auth.isLoggedIn()).toBe(true);
    expect(auth.user()).toEqual(user);
    expect(navigate).toHaveBeenCalledWith('/accounts');
    http.verify();
  });

  it('shows the backend message on a 422 and clears the password', async () => {
    const { http, auth, navigate, fixture, page } = await setUp();
    fixture.componentInstance.form.setValue({ username: 'jdoe', password: 'wrong' });
    fixture.componentInstance.submit();

    http
      .expectOne('/api/v1/users/login')
      .flush('Invalid username or password', { status: 422, statusText: 'Unprocessable Content' });
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Invalid username or password');
    expect(fixture.componentInstance.form.controls.password.value).toBe('');
    expect(fixture.componentInstance.form.controls.username.value).toBe('jdoe');
    expect(auth.isLoggedIn()).toBe(false);
    expect(navigate).not.toHaveBeenCalled();
  });

  it('says the server is unreachable when the request never gets a response', async () => {
    const { http, fixture, page } = await setUp();
    fixture.componentInstance.form.setValue({ username: 'jdoe', password: 'secret' });
    fixture.componentInstance.submit();

    http.expectOne('/api/v1/users/login').error(new ProgressEvent('error'));
    await fixture.whenStable();

    expect(page.querySelector('[role="alert"]')?.textContent).toContain('Cannot reach the bank server');
  });
});
