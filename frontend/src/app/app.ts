import { Component, computed, inject } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { LogoutButton } from './rage-feature/logout/logout';
import { STAFF_ROLES } from './rage-service/auth.guard';
import { AuthService } from './rage-service/auth.service';

@Component({
  imports: [RouterOutlet, RouterLink, RouterLinkActive, LogoutButton],
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly auth = inject(AuthService);
  protected readonly isStaff = computed(() => {
    const user = this.auth.user();
    return user !== null && STAFF_ROLES.includes(user.userType);
  });
}
