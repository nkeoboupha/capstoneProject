import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { AccountApi, errorMessage } from '../../shared/account-api';
import { Account } from '../../shared/bank';

// Admin only page, the backend cancels an account only when it is APPROVED or PENDING
// and its balance is exactly zero - the page shows those rules instead of hiding accounts
@Component({
  selector: 'app-cancel-account',
  imports: [CurrencyPipe],
  templateUrl: './cancel-account.html',
  styleUrl: './cancel-account.css',
})
export class CancelAccount implements OnInit {
  private readonly api = inject(AccountApi);

  protected readonly accounts = signal<Account[]>([]);
  protected readonly loading = signal(true);
  protected readonly confirmingId = signal<number | null>(null);
  protected readonly cancellingId = signal<number | null>(null);
  protected readonly error = signal('');
  protected readonly success = signal('');

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.api.getAll().subscribe({
      next: (accounts) => {
        this.accounts.set(
          accounts
            .filter((a) => a.status === 'APPROVED' || a.status === 'PENDING')
            .sort((a, b) => a.accountId - b.accountId),
        );
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }

  protected canCancel(account: Account): boolean {
    return Number(account.balance) === 0;
  }

  protected ask(account: Account): void {
    this.error.set('');
    this.success.set('');
    this.confirmingId.set(account.accountId);
  }

  protected keep(): void {
    this.confirmingId.set(null);
  }

  protected confirm(account: Account): void {
    if (this.cancellingId() !== null) return;
    this.cancellingId.set(account.accountId);
    this.error.set('');
    this.success.set('');

    this.api.cancel(account.accountId).subscribe({
      next: (cancelled) => {
        this.success.set(`Account #${cancelled.accountId} has been cancelled.`);
        this.confirmingId.set(null);
        this.cancellingId.set(null);
        this.load();
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.confirmingId.set(null);
        this.cancellingId.set(null);
      },
    });
  }
}
