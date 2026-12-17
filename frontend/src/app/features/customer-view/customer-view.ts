import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CustomerViewService } from '../../shared/customer-view-service';
import { Account, User } from '../../models/bank';
import { AuthService } from '../../rage-service/auth.service';
import { errorMessage } from '../../services/account-api';
import { TitleCasePipe, CurrencyPipe } from '@angular/common';

@Component({
  imports: [TitleCasePipe , CurrencyPipe],
  selector: 'app-customer-view',
  styleUrl: './customer-view.css',
  templateUrl: './customer-view.html',
})
export class CustomerView {
  private customerViewService = inject(CustomerViewService);

  private auth = inject(AuthService);

  protected accounts : WritableSignal<Array<Account>> = signal([]);
  protected customers : WritableSignal<Array<User>> = signal([]);

  protected errorMessages : WritableSignal<Array<String>> = signal([]);

  refreshCustomerViewData(){
    this.accounts.set([]);
    this.customers.set([]);
    this.errorMessages.set([]);
    const { username, password } = this.auth.requireCredentials();

    this.customerViewService.getAllCustomers(username, password).subscribe({
      next: value => this.customers.set(value),
      error: error => this.errorMessages.update(messages => [...messages, "Error refreshing customers: " + errorMessage(error)]),
      complete: () => console.log("customers refreshed")
    })

    this.customerViewService.getAllAccounts(username, password).subscribe({
      next: value => this.accounts.set(value),
      error: error => this.errorMessages.update(messages => [...messages, "Error refreshing accounts: " + errorMessage(error)]),
      complete: () => console.log("accounts refreshed")
    });
  }

  ngOnInit(){
    this.refreshCustomerViewData();
  }
}
