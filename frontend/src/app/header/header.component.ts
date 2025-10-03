import { Component, inject } from '@angular/core';
import { RouterModule } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {
  authService = inject(AuthService);
  isAuthenticated = this.authService.isAuthenticated;

  user = this.authService.userData;

  logout() {
    this.authService.logout(true);
  }

  deleteUser() {
    this.authService.deleteUser();
  }
}
