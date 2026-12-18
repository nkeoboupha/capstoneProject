import { Routes } from '@angular/router';
import { AccountApplication } from './features/account-application/account-application';
import { AccountView } from './features/account-view/account-view';
import { ApplicationDecision } from './features/application-decision/application-decision';
import { CancelAccount } from './features/cancel-account/cancel-account';
import { CustomerView } from './features/customer-view/customer-view';
import { Login } from './features/login/login';
import { Register } from './features/register/register';
import { DepositWithdraw } from './features/deposit-withdraw/deposit-withdraw';
import { ADMIN_ROLES, authGuard, STAFF_ROLES } from './shared/auth.guard';
import { Transfer } from './features/transfer/transfer';

export const routes: Routes = [
  { path: 'login', component: Login },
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
  {
    path: 'cancel',
    component: CancelAccount,
    canActivate: [authGuard],
    data: { roles: ADMIN_ROLES },
  },
  { path: '', redirectTo: 'transact', pathMatch: 'full' },

  // Never point '**' at a guarded route (including ''): that would loop.
  { path: '**', redirectTo: 'login' },
];
