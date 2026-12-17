import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { UserType } from '../models/bank';
import { AuthService } from './auth.service';

export const STAFF_ROLES: UserType[] = ['EMPLOYEE', 'ADMIN'];

// Routes may list the allowed roles in data.roles; without it any logged-in user passes.
export const authGuard: CanActivateFn = (route) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const user = auth.user();
  if (!auth.isLoggedIn() || !user) {
    return router.parseUrl('/login');
  }
  const roles: UserType[] | undefined = route.data['roles'];
  return !roles || roles.includes(user.userType) ? true : router.parseUrl('/accounts');
};
