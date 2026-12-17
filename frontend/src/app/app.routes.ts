import { Routes } from '@angular/router';
import { DepositWithdraw } from './rage-feature/deposit-withdraw/deposit-withdraw';
import { authGuard } from './rage-service/auth.guard';

export const routes: Routes = [
  { path: 'transact', component: DepositWithdraw, canActivate: [authGuard] },
  { path: '', redirectTo: 'transact', pathMatch: 'full' },
];
