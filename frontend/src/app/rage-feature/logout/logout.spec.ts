import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { AuthService } from '../../rage-service/auth.service';
import { LogoutButton } from './logout';

describe('LogoutButton', () => {
  it('shows nothing while logged out', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const fixture = TestBed.createComponent(LogoutButton);
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('button')).toBeNull();
  });

  it('clears the login and goes to /login', async () => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()] });
    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'jdoe', password: 'secret' });
    auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: 'CUSTOMER' });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    const fixture = TestBed.createComponent(LogoutButton);
    await fixture.whenStable();
    fixture.nativeElement.querySelector('button').click();
    expect(auth.isLoggedIn()).toBe(false);
    expect(navigate).toHaveBeenCalledWith('/login');
  });
});
