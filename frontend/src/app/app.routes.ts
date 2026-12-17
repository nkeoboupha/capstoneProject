import { Routes } from '@angular/router';
import { AccountApplication } from './account-application/account-application';
import { AccountView } from './account-view/account-view';
import { DepositWithdraw } from './rage-feature/deposit-withdraw/deposit-withdraw';
import { authGuard } from './rage-service/auth.guard';
import { loggedInGuard } from './services/logged-in-guard';
import { Transfer } from './transfer/transfer';

// No /login route here: Roman's Login adds it. The guard redirects to '/login'.
export const routes: Routes = [
  { path: 'accounts', component: AccountView, canActivate: [loggedInGuard] },
  { path: 'apply', component: AccountApplication, canActivate: [loggedInGuard] },
  { path: 'transfer', component: Transfer, canActivate: [loggedInGuard] },
  { path: 'transact', component: DepositWithdraw, canActivate: [authGuard] },
  { path: '', redirectTo: 'transact', pathMatch: 'full' },
];
