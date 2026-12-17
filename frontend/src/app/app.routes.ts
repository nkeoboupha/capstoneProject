import { Routes } from '@angular/router';
import { AccountApplication } from './features/account-application/account-application';
import { AccountView } from './features/account-view/account-view';
import { ApplicationDecision } from './features/application-decision/application-decision';
import { CustomerView } from './features/customer-view/customer-view';
import { Register } from './features/register/register';
import { DepositWithdraw } from './features/deposit-withdraw/deposit-withdraw';
import { authGuard, STAFF_ROLES } from './shared/auth.guard';
import { Transfer } from './features/transfer/transfer';

export const routes: Routes = [
  { path: 'register', component: Register },
  { path: 'accounts', component: AccountView, canActivate: [authGuard] },
  { path: 'apply', component: AccountApplication, canActivate: [authGuard] },
  { path: 'transact', component: DepositWithdraw, canActivate: [authGuard] },
  { path: 'transfer', component: Transfer, canActivate: [authGuard] },
  {
    path: 'applications',
    component: ApplicationDecision,
    canActivate: [authGuard],
    data: { roles: STAFF_ROLES },
  },
  {
    path: 'customers',
    component: CustomerView,
    canActivate: [authGuard],
    data: { roles: STAFF_ROLES },
  },
  { path: '', redirectTo: 'transact', pathMatch: 'full' },

  // LOGIN GOES HERE: { path: 'login', component: Login },
  // It must stay above the '**' route. Until it exists, the guard's redirect to
  // '/login' falls through to '**' and lands on the public Register page.
  // Never point '**' at a guarded route (including ''): that would loop.
  { path: '**', redirectTo: 'register' },
];
