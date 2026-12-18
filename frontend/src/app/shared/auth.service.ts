import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { API } from './api-url';
import { Credentials, User } from './bank';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  // In memory only. A page refresh logs the user out.
  readonly credentials = signal<Credentials | null>(null);
  readonly user = signal<User | null>(null);
  readonly isLoggedIn = computed(() => this.credentials() !== null);

  login(username: string, password: string): Observable<User> {
    return this.http
      .post<User>(`${API}/users/login`, { username, password })
      .pipe(
        tap((user) => {
          this.credentials.set({ username, password });
          this.user.set(user);
        }),
      );
  }

  requireCredentials(): Credentials {
    const credentials = this.credentials();
    if (!credentials) {
      throw new Error('Not logged in');
    }
    return credentials;
  }

  logout() {
    this.credentials.set(null);
    this.user.set(null);
  }
}
