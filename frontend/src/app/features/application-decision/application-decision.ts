import { Component, signal, inject, WritableSignal } from '@angular/core';
import { form, FormField, FormRoot, required, min } from '@angular/forms/signals';
import { AccountResponse } from '../../shared/account-response';
import { AccountCredentials } from '../../shared/account-credentials';
import { ApplicationDecisionService } from '../../shared/application-decision-service';
import { LowerCasePipe } from '@angular/common';

interface ApplicationDecisionModel{
  accountId: number;
  action: "APPROVED" | "DENIED";
}

@Component({
  imports: [FormField, FormRoot, LowerCasePipe],
  selector: 'app-application-decision',
  styleUrl: './application-decision.css',
  templateUrl: './application-decision.html',
})
export class ApplicationDecision {
  private applicationDecisionService = inject(ApplicationDecisionService);

  //Placeholders until we can get a service that stores username and password
  private username : string = "admin1";
  private password : string = "password";

  protected applicationDecisionModel = signal<ApplicationDecisionModel>({accountId: 0, action: 'DENIED'});

  protected accountResponse : WritableSignal<AccountResponse | null> = signal(null);
  protected errorMessage = signal('');

  protected applicationDecisionForm = form(this.applicationDecisionModel, (path) => {
    required(path.accountId, {message: "Account ID is required"});
    min(path.accountId, 1, {message: "Account ID must be positive"});
    required(path.action, {message: "Action is required"});
  },
  {
    submission : {
      action : async () => {
        this.accountResponse.set(null);
        this.errorMessage.set('');

        let observable = 
        this.applicationDecisionForm.action().value() == 'DENIED' ? 
        this.applicationDecisionService.deny({username: this.username, password: this.password}, this.applicationDecisionForm.accountId().value()) :
        this.applicationDecisionService.approve({username: this.username, password: this.password}, this.applicationDecisionForm.accountId().value());

        observable.subscribe({
          next: value => this.accountResponse.set(value),
          error: error => this.errorMessage.set(error.error),
          complete: () => {
            console.log(this.accountResponse());
            this.applicationDecisionModel.set({accountId: 0, action: 'DENIED'});
            this.applicationDecisionForm().reset();
          }
        }
        );
      }
    }
  }
);
}
