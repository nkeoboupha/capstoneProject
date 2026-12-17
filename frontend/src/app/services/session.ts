import { Injectable, signal } from '@angular/core';
import { Credentials, User } from '../models/bank';

// The backend has no sessions, so every request must carry the credentials.
// They live in memory only: a page refresh logs the user out.
@Injectable({ providedIn: 'root' })
export class Session {
  readonly credentials = signal<Credentials | null>(null);
  readonly user = signal<User | null>(null);

  start(credentials: Credentials, user: User): void {
    this.credentials.set(credentials);
    this.user.set(user);
  }

  end(): void {
    this.credentials.set(null);
    this.user.set(null);
  }

  requireCredentials(): Credentials {
    const credentials = this.credentials();
    if (!credentials) {
      throw new Error('Not logged in');
    }
    return credentials;
  }
}
