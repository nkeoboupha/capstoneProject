import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LogoutButton } from './features/logout/logout';
import { STAFF_ROLES } from './shared/auth.guard';
import { AuthService } from './shared/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LogoutButton],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly isStaff = computed(() => {
    const user = this.auth.user();
    return user !== null && STAFF_ROLES.includes(user.userType);
  });
  protected readonly isAdmin = computed(() => this.auth.user()?.userType === 'ADMIN');
}
