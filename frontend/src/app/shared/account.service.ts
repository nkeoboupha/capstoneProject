import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API } from './api-url';
import { Account, Credentials } from './bank';
import { AuthService } from './auth.service';

interface DebitOrCreditRequest extends Credentials {
  amount: number;
}

@Injectable({ providedIn: 'root' })
export class AccountService {
  private http = inject(HttpClient);
  private auth = inject(AuthService);
  private base = `${API}/accounts`;

  private creds(): Credentials {
    const c = this.auth.credentials();
    if (!c) throw new Error('Not logged in');
    return c;
  }

  getMyAccounts(): Observable<Account[]> {
    const { username, password } = this.creds();
    const headers = new HttpHeaders({ Username: username, Password: password });
    return this.http.get<Account[]>(`${this.base}/mine`, { headers });
  }

  deposit(accountId: number, amount: number): Observable<Account> {
    const body: DebitOrCreditRequest = { ...this.creds(), amount };
    return this.http.post<Account>(`${this.base}/${accountId}/deposits`, body);
  }

  withdraw(accountId: number, amount: number): Observable<Account> {
    const body: DebitOrCreditRequest = { ...this.creds(), amount };
    return this.http.post<Account>(`${this.base}/${accountId}/withdrawals`, body);
  }
}
