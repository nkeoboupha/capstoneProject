import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from '../../rage-service/auth.service';
import { CustomerView } from './customer-view';

describe('CustomerView', () => {
  let component: CustomerView;
  let fixture: ComponentFixture<CustomerView>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CustomerView],
      providers: [provideHttpClient(), provideHttpClientTesting()],
    }).compileComponents();

    const auth = TestBed.inject(AuthService);
    auth.credentials.set({ username: 'jdoe', password: 'secret' });
    auth.user.set({ userId: 1, username: 'jdoe', fname: 'Jane', lname: 'Doe', userType: 'EMPLOYEE' });

    fixture = TestBed.createComponent(CustomerView);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads with the logged-in credentials and shows a 422 message', async () => {
    const http = TestBed.inject(HttpTestingController);
    const customers = http.expectOne('/api/v1/users/customers');
    expect(customers.request.headers.get('Username')).toBe('jdoe');
    expect(customers.request.headers.get('Password')).toBe('secret');
    customers.flush('Not allowed for this role CUSTOMER', { status: 422, statusText: 'Unprocessable Content' });
    http.expectOne('/api/v1/accounts').flush([]);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Not allowed for this role CUSTOMER');
  });
});
