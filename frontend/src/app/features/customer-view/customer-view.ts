import { Component, inject, signal, WritableSignal, OnInit } from '@angular/core';
import { CustomerViewService } from '../../shared/customer-view-service';
import { AccountResponse } from '../../shared/account-response';
import { UserResponse } from '../../shared/user-response';
import { TitleCasePipe, CurrencyPipe } from '@angular/common';

@Component({
  imports: [TitleCasePipe , CurrencyPipe],
  selector: 'app-customer-view',
  styleUrl: './customer-view.css',
  templateUrl: './customer-view.html',
})
export class CustomerView {
  private customerViewService = inject(CustomerViewService);

  //Placeholders until we can get a service that stores username and password
  private username = 'admin1';
  private password = 'password';

  protected accounts : WritableSignal<Array<AccountResponse>> = signal([]);
  protected customers : WritableSignal<Array<UserResponse>> = signal([]);

  protected errorMessages : WritableSignal<Array<String>> = signal([]);

  refreshCustomerViewData(){
    this.accounts.set([]);
    this.customers.set([]);
    this.errorMessages.set([]);

    this.customerViewService.getAllCustomers(this.username, this.password).subscribe({
      next: value => this.customers.set(value),
      error: error => this.errorMessages.update(messages => [...messages, "Error refreshing customers: " + error.error]),
      complete: () => console.log("customers refreshed")
    })

    this.customerViewService.getAllAccounts(this.username, this.password).subscribe({
      next: value => this.accounts.set(value),
      error: error => this.errorMessages.update(messages => [...messages, "Error refreshing accounts: " + error.error]),
      complete: () => console.log("accounts refreshed")
    });
  }

  ngOnInit(){
    this.refreshCustomerViewData();
  }
}
