import { Component, inject } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../rage-service/auth.service';

@Component({
  selector: 'app-logout-button',
  templateUrl: './logout.html'
})
export class LogoutButton {
  protected auth = inject(AuthService);
  private router = inject(Router);

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/login');
  }
}
