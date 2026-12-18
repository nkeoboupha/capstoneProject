import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import {
  AbstractControl,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { errorMessage } from '../../shared/account-api';
import { AuthService } from '../../shared/auth.service';

// The backend uses @NotBlank so a value of only spaces is rejected there too 
function notBlank(control: AbstractControl): ValidationErrors | null {
  return String(control.value ?? '').trim() ? null : { required: true };
}

@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly fb = inject(NonNullableFormBuilder);

  protected readonly submitting = signal(false);
  protected readonly error = signal('');

  readonly form = this.fb.group({
    username: ['', [Validators.required, notBlank]],
    password: ['', [Validators.required, notBlank]],
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    if (this.submitting()) return;

    const { username, password } = this.form.getRawValue();
    this.submitting.set(true);
    this.error.set('');

    this.auth.login(username, password).subscribe({
      next: (user) => {
        this.submitting.set(false);
        if(user.userType === 'CUSTOMER')
          this.router.navigateByUrl('/accounts');
        else if(user.userType === 'ADMIN' || user.userType === 'EMPLOYEE')
          this.router.navigateByUrl('/customers');
      },
      error: (err: HttpErrorResponse) => {
        // 422 carries the backend text
        this.error.set(
          err.status === 0 ? 'Cannot reach the bank server. Please try again later.' : errorMessage(err),
        );
        this.form.controls.password.reset();
        this.submitting.set(false);
      },
    });
  }
}
