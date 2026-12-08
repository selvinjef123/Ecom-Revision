import { Component, inject } from '@angular/core';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-admin-portal',
  standalone: true,
  imports: [RouterOutlet, RouterLink],
  template: `
    <div style="padding: 1.5rem;">
      <header style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #cbd5e1; padding-bottom: 0.75rem; margin-bottom: 1rem;">
        <h2>Admin Management Portal ({{ auth.currentUser()?.fullName }})</h2>
        <nav style="display: flex; gap: 1rem;">
          <a routerLink="/admin/categories">Manage Categories</a>
          <a routerLink="/admin/products">Manage Products</a>
          <a routerLink="/customer">View Storefront</a>
        </nav>
      </header>
      <router-outlet />
    </div>
  `
})
export class AdminPortalComponent {
  auth = inject(AuthService);
}