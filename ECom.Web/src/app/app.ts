import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';
import { UiStateService } from './core/services/ui-state.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, AsyncPipe],
  template: `
    <nav aria-label="Primary Navigation" style="display: flex; flex-wrap: wrap; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: #1e293b; color: white; font-family: system-ui, sans-serif;">
      <div style="display: flex; flex-wrap: wrap; gap: 1.25rem; align-items: center;">
        <strong>ECom Platform</strong>
        <a routerLink="/" style="color: #e2e8f0; text-decoration: none;">Health</a>
        @if (auth.isAuthenticated()) {
          <a routerLink="/customer" style="color: #e2e8f0; text-decoration: none;">Storefront</a>
          <a routerLink="/cart" style="color: #38bdf8; text-decoration: none;">
            Cart ({{ cartService.cartCount$ | async }})
          </a>
          <a routerLink="/orders" style="color: #e2e8f0; text-decoration: none;">My Orders</a>
          @if (auth.userRole() === 'Admin') {
            <a routerLink="/admin/dashboard" style="color: #fbbf24; text-decoration: none; font-weight: 600;">Admin Portal</a>
          }
        }
      </div>

      <div style="display: flex; gap: 1rem; align-items: center;">
        @if (auth.isAuthenticated()) {
          <span>{{ auth.currentUser()?.fullName }} ({{ auth.userRole() }})</span>
          <button (click)="auth.logout()" style="padding: 0.35rem 0.75rem; cursor: pointer;">Logout</button>
        } @else {
          <a routerLink="/login" style="color: #e2e8f0; text-decoration: none;">Login</a>
          <a routerLink="/register" style="color: #38bdf8; text-decoration: none;">Register</a>
        }
      </div>
    </nav>

    @if (ui.isLoading()) {
      <div role="status" aria-live="polite" style="background: #0284c7; color: white; text-align: center; padding: 0.25rem; font-size: 0.85rem;">
        Loading...
      </div>
    }

    @if (ui.globalError(); as err) {
      <div role="alert" style="background: #fee2e2; color: #991b1b; padding: 0.75rem 1.5rem; display: flex; justify-content: space-between; align-items: center;">
        <span>{{ err }}</span>
        <button (click)="ui.clearError()" aria-label="Dismiss error">Dismiss</button>
      </div>
    }

    <main style="font-family: system-ui, sans-serif;">
      <router-outlet />
    </main>
  `
})
export class App implements OnInit {
  auth = inject(AuthService);
  cartService = inject(CartService);
  ui = inject(UiStateService);

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.cartService.loadCart().subscribe();
    }
  }
}