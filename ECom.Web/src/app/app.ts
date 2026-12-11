import { Component, OnInit, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { AuthService } from './core/services/auth.service';
import { CartService } from './core/services/cart.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, AsyncPipe],
  template: `
    <nav style="display: flex; justify-content: space-between; align-items: center; padding: 1rem 1.5rem; background: #1e293b; color: white; font-family: system-ui, sans-serif;">
      <div style="display: flex; gap: 1.5rem; align-items: center;">
        <strong>ECom Platform</strong>
        <a routerLink="/" style="color: #e2e8f0; text-decoration: none;">Health</a>
        @if (auth.isAuthenticated()) {
          <a routerLink="/customer" style="color: #e2e8f0; text-decoration: none;">Storefront</a>
          <a routerLink="/cart" style="color: #38bdf8; text-decoration: none;">
          <a routerLink="/orders" style="color: #e2e8f0; text-decoration: none;">My Orders</a>
            Cart ({{ cartService.cartCount$ | async }})
          </a>
          @if (auth.userRole() === 'Admin') {
            <a routerLink="/admin" style="color: #38bdf8; text-decoration: none;">Admin Portal</a>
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
    <main style="font-family: system-ui, sans-serif;">
      <router-outlet />
    </main>
  `
})
export class App implements OnInit {
  auth = inject(AuthService);
  cartService = inject(CartService);

  ngOnInit(): void {
    if (this.auth.isAuthenticated()) {
      this.cartService.loadCart().subscribe();
    }
  }
}