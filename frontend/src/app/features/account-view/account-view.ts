import { CurrencyPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Account } from '../../shared/bank';
import { AccountApi, errorMessage } from '../../shared/account-api';

@Component({
  selector: 'app-account-view',
  imports: [CurrencyPipe, RouterLink],
  templateUrl: './account-view.html',
  styleUrl: './account-view.css',
})
export class AccountView implements OnInit {
  private readonly api = inject(AccountApi);

  protected readonly accounts = signal<Account[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal('');

  ngOnInit(): void {
    this.load();
  }

  protected load(): void {
    this.loading.set(true);
    this.error.set('');
    this.api.getMine().subscribe({
      next: (accounts) => {
        this.accounts.set(accounts);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.loading.set(false);
      },
    });
  }
}
