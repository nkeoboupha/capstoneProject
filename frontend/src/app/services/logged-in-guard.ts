import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { Session } from './session';

// Returning a UrlTree redirects; returning true lets the route load.
export const loggedInGuard: CanActivateFn = () =>
  inject(Session).credentials() ? true : inject(Router).createUrlTree(['/login']);
