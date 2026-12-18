import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { API } from './api-url';
import { Account } from './bank';
import { AuthService } from './auth.service';

const BASE_URL = `${API}/accounts`;

@Injectable({ providedIn: 'root' })
export class AccountApi {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  // GETs have no body, so the credentials go in headers.
  getMine(): Observable<Account[]> {
    return this.http.get<Account[]>(`${BASE_URL}/mine`, { headers: this.credentialHeaders() });
  }

  // Employees and admins only.
  getAll(): Observable<Account[]> {
    return this.http.get<Account[]>(BASE_URL, { headers: this.credentialHeaders() });
  }

  // POSTs carry the credentials in the body, next to the rest of the DTO.
  apply(jointUsernames: string[]): Observable<Account> {
    return this.http.post<Account>(BASE_URL, {
      ...this.auth.requireCredentials(),
      jointUsernames,
    });
  }

  transfer(fromAccountId: number, accountIdTo: number, amount: number): Observable<Account> {
    return this.http.post<Account>(`${BASE_URL}/${fromAccountId}/transfers`, {
      ...this.auth.requireCredentials(),
      accountIdTo,
      amount,
    });
  }

  // Admins only - doesn't actually delete it, just cancels the account on the backend
  cancel(accountId: number): Observable<Account> {
    return this.http.delete<Account>(`${BASE_URL}/${accountId}`, {
      body: this.auth.requireCredentials(),
    });
  }

  private credentialHeaders(): Record<string, string> {
    const { username, password } = this.auth.requireCredentials();
    return { Username: username, Password: password };
  }
}

// The backend sends business-rule failures as 422 with a plain-text message.
export function errorMessage(error: HttpErrorResponse): string {
  if (error.status === 422 && typeof error.error === 'string') {
    return error.error;
  }
  return 'Something went wrong. Please try again.';
}
