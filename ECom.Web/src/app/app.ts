import { Component } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <nav style="display: flex; gap: 1.5rem; padding: 1rem 1.5rem; background: #1e293b; color: white; font-family: system-ui, sans-serif;">
      <strong>ECom Platform</strong>
      <a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{ exact: true }" style="color: #e2e8f0; text-decoration: none;">Health</a>
      <a routerLink="/categories" routerLinkActive="active" style="color: #e2e8f0; text-decoration: none;">Categories</a>
      <a routerLink="/products" routerLinkActive="active" style="color: #e2e8f0; text-decoration: none;">Products</a>
    </nav>
    <main style="font-family: system-ui, sans-serif;">
      <router-outlet></router-outlet>
    </main>
  `
})
export class App {}