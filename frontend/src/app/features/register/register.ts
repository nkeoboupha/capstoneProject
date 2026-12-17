import { Component, signal, inject, WritableSignal } from '@angular/core';
import { form, FormField, FormRoot, required } from '@angular/forms/signals';
import { RegisterRequest } from '../../shared/register-request';
import { RegisterService } from '../../shared/register-service';
import { User } from '../../models/bank';
import { errorMessage } from '../../services/account-api';

@Component({
  imports: [FormField, FormRoot],
  selector: 'app-register',
  styleUrl: './register.css',
  templateUrl: './register.html',
})
export class Register {
  private registerService = inject(RegisterService);

  protected registerModel = signal<RegisterRequest>({username: '', password: '', fname: '', lname: ''});

  protected userResponse : WritableSignal<User | null> = signal(null);
  protected errorMessage = signal('');

  protected registerForm = form(this.registerModel, (path) => {
    required(path.username, {message: "Username is required"});
    required(path.password, {message: "Password is required"});
    required(path.fname, {message: "First name is required"});
    required(path.lname, {message: "Last name is required"});
  },
  {
    submission: {
      action: async () => {
        this.userResponse.set(null);
        this.registerService.register(this.registerModel()).subscribe({
          next: value => {
            this.userResponse.set(value);
          },
          error: error => {
            this.errorMessage.set(errorMessage(error));
          },
          complete: () => {
            this.registerModel.set({username: '', password: '', fname: '', lname: ''});
            this.registerForm().reset();
            //Placeholder until able to navigate to login page
            console.log(this.userResponse());
          },
        });
      }
    }
  }
);
}
