import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { CurrencyPipe } from '@angular/common';
import {
  AbstractControl, NonNullableFormBuilder, ReactiveFormsModule,
  ValidationErrors, Validators,
} from '@angular/forms';
import { AccountService } from '../../shared/account.service';
import { Account } from '../../shared/bank';
import { AccountApi, errorMessage } from '../../shared/account-api';
import { AuthService } from '../../shared/auth.service';

type TransactionType = 'deposit' | 'withdraw';

@Component({
  selector: 'app-deposit-withdraw',
  standalone: true,
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './deposit-withdraw.html',
})
export class DepositWithdraw implements OnInit {
  private fb = inject(NonNullableFormBuilder);
  private accountService = inject(AccountService);
  private accountApi = inject(AccountApi);
  private auth = inject(AuthService);

  accounts = signal<Account[]>([]);
  loading = signal(true);
  submitting = signal(false);
  result = signal<{ kind: 'success' | 'error'; text: string } | null>(null);

  form = this.fb.group(
    {
      type: this.fb.control<TransactionType>('deposit'),
      accountId: this.fb.control<number | null>(null, Validators.required),
      amount: this.fb.control<number | null>(null, [
        Validators.required,
        Validators.min(0.01),
        Validators.pattern(/^\d+(\.\d{1,2})?$/), // max 2 decimal places
      ]),
    },
    { validators: (g) => this.sufficientFunds(g) },
  );

  private accountId = toSignal(this.form.controls.accountId.valueChanges, { initialValue: null });
  selectedAccount = computed(() => this.accounts().find((a) => a.accountId === this.accountId()) ?? null);

  ngOnInit() {
    this.loadAccounts();
  }

  private loadAccounts() {
    // Admins may use any account; everyone else only their own.
    const isAdmin = this.auth.user()?.userType === 'ADMIN';
    const request$ = isAdmin ? this.accountApi.getAll() : this.accountService.getMyAccounts();

    request$.subscribe({
      next: (accts) => {
        // The backend rejects deposits and withdrawals on accounts that aren't approved.
        this.accounts.set(accts.filter((a) => a.status === 'APPROVED'));
        this.loading.set(false);
      },
      error: () => {
        this.result.set({ kind: 'error', text: 'Could not load your accounts.' });
        this.loading.set(false);
      },
    });
  }

  private sufficientFunds(group: AbstractControl): ValidationErrors | null {
    const { type, accountId, amount } = group.value;
    if (type !== 'withdraw' || accountId == null || amount == null) return null;
    const acct = this.accounts().find((a) => a.accountId === accountId);
    return acct && amount > acct.balance ? { insufficientFunds: true } : null;
  }

  submit() {
    if (this.form.invalid || this.submitting()) return;

    const { type, accountId, amount } = this.form.getRawValue();
    const request$ =
      type === 'deposit'
        ? this.accountService.deposit(accountId!, amount!)
        : this.accountService.withdraw(accountId!, amount!);

    this.submitting.set(true);
    this.result.set(null);

    request$.subscribe({
      next: () => {
        this.result.set({
          kind: 'success',
          text: type === 'deposit' ? 'Deposit complete.' : 'Withdrawal complete.',
        });
        this.form.controls.amount.reset();
        this.loadAccounts(); // refresh balances from the server
        this.submitting.set(false);
      },
      error: (err) => {
        this.result.set({ kind: 'error', text: errorMessage(err) });
        this.submitting.set(false);
      },
    });
  }
}
