import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormArray, FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Account } from '../../shared/bank';
import { AccountApi, errorMessage } from '../../shared/account-api';

@Component({
  selector: 'app-account-application',
  imports: [ReactiveFormsModule],
  templateUrl: './account-application.html',
})
export class AccountApplication {
  private readonly api = inject(AccountApi);

  // A FormArray because the number of joint owners isn't known up front.
  protected readonly form = new FormGroup({
    jointUsernames: new FormArray<FormControl<string>>([]),
  });

  protected readonly submitting = signal(false);
  protected readonly error = signal('');
  protected readonly created = signal<Account | null>(null);

  protected get jointUsernames(): FormArray<FormControl<string>> {
    return this.form.controls.jointUsernames;
  }

  protected addOwner(): void {
    this.jointUsernames.push(
      new FormControl('', {
        nonNullable: true,
        // At least one non-space character.
        validators: [Validators.required, Validators.pattern(/\S/)],
      }),
    );
  }

  protected removeOwner(index: number): void {
    this.jointUsernames.removeAt(index);
  }

  protected submit(): void {
    if (this.form.invalid || this.submitting()) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.error.set('');
    this.created.set(null);

    const usernames = this.jointUsernames.getRawValue().map((name) => name.trim());
    this.api.apply(usernames).subscribe({
      next: (account) => {
        this.created.set(account);
        this.jointUsernames.clear();
        this.submitting.set(false);
      },
      error: (err: HttpErrorResponse) => {
        this.error.set(errorMessage(err));
        this.submitting.set(false);
      },
    });
  }
}
