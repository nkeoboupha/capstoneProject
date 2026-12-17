import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import {
  AbstractControl,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Account } from '../../shared/bank';
import { AccountApi, errorMessage } from '../../shared/account-api';
import { AuthService } from '../../shared/auth.service';

// Sits on the group, not one control, because it compares two fields.
function differentAccounts(group: AbstractControl): ValidationErrors | null {
  const from = group.get('fromAccountId')?.value;
  const to = group.get('accountIdTo')?.value;
  return from !== null && from === to ? { sameAccount: true } : null;
}

// Mirrors the backend rule: no more than 2 decimal places.
function maxTwoDecimals(control: AbstractControl): ValidationErrors | null {
  const value = control.value;
  return value === null || /^-?\d+(\.\d{1,2})?$/.test(String(value)) ? null : { decimals: true };
}

@Component({
  selector: 'app-transfer',
  imports: [ReactiveFormsModule, CurrencyPipe],
  templateUrl: './transfer.html',
})
export class Transfer implements OnInit {
  private readonly api = inject(AccountApi);
  private readonly auth = inject(AuthService);

  protected readonly accounts = signal<Account[]>([]);
  protected readonly loading = signal(true);
  protected readonly submitting = signal(false);
  protected readonly error = signal('');
  protected readonly success = signal('');

  protected readonly form = new FormGroup(
    {
      fromAccountId: new FormControl<number | null>(null, Validators.required),
      accountIdTo: new FormControl<number | null>(null, [Validators.required, Validators.min(1)]),
      amount: new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(0.01),
        maxTwoDecimals,
      ]),
    },
    { validators: differentAccounts },
  );

  ngOnInit(): void {
    this.loadAccounts();
  }

  private loadAccounts(): void {
    // Admins may transfer from any account; everyone else only from their own.
    const isAdmin = this.auth.user()?.userType === 'ADMIN';
    const request = isAdmin ? this.api.getAll() : this.api.getMine();

    request.subscribe({
      next: (accounts) => {
        // The backend rejects transfers from accounts that aren't approved.
        this.accounts.set(accounts.filter((account) => account.status === 'APPROVED'));
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  protected submit(): void {
    const { fromAccountId, accountIdTo, amount } = this.form.getRawValue();
    if (
      this.form.invalid ||
      this.submitting() ||
      fromAccountId === null ||
      accountIdTo === null ||
      amount === null
    ) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set('');
    this.success.set('');

    this.api.transfer(fromAccountId, accountIdTo, amount).subscribe({
      next: () => {
        this.success.set(`Sent $${amount.toFixed(2)} from #${fromAccountId} to #${accountIdTo}.`);
        this.form.reset();
        this.submitting.set(false);
        // Re-read balances from the server instead of doing the math here.
        this.loadAccounts();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.submitting.set(false);
      },
    });
  }
}
