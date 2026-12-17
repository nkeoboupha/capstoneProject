import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

export interface Credentials { username: string; password: string; }

export interface UserResponse {
  userId: number;
  username: string;
  fname: string;
  lname: string;
  userType: 'CUSTOMER' | 'EMPLOYEE' | 'ADMIN';
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);

  // In memory only. A page refresh logs the user out.
  readonly credentials = signal<Credentials | null>(null);
  readonly user = signal<UserResponse | null>(null);
  readonly isLoggedIn = computed(() => this.credentials() !== null);

  login(username: string, password: string): Observable<UserResponse> {
    return this.http
      .post<UserResponse>('/api/v1/users/login', { username, password })
      .pipe(
        tap((user) => {
          this.credentials.set({ username, password });
          this.user.set(user);
        }),
      );
  }

  logout() {
    this.credentials.set(null);
    this.user.set(null);
  }
}
