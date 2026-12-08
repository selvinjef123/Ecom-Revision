import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink } from '@angular/router';
import { ProductService } from '../../../core/services/product.service';
import { AuthService } from '../../../core/services/auth.service';
import { Product } from '../../../core/models/product.model';
import { HighlightPriceDirective } from '../../../shared/directives/highlight-price.directive';

@Component({
  selector: 'app-customer-portal',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, HighlightPriceDirective],
  template: `
    <div style="padding: 1.5rem;">
      <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Customer Storefront — Welcome, {{ auth.currentUser()?.fullName }}</h2>
        <nav style="display: flex; gap: 1rem;">
          <a routerLink="/customer">Catalog</a>
          @if (auth.userRole() === 'Admin') {
            <a routerLink="/admin">Switch to Admin Portal</a>
          }
        </nav>
      </header>

      <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 1rem;">
        @for (p of products; track p.id) {
          <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1rem;">
            <small style="color: #64748b;">{{ p.categoryName }}</small>
            <h3 style="margin: 0.25rem 0;">{{ p.name }}</h3>
            <p [appHighlightPrice]="p.price">{{ p.price | currency }}</p>
            <p style="font-size: 0.875rem; color: #475569;">{{ p.description || 'No description' }}</p>
          </div>
        }
      </div>
      <router-outlet />
    </div>
  `
})
export class CustomerPortalComponent implements OnInit {
  auth = inject(AuthService);
  private productService = inject(ProductService);
  products: Product[] = [];

  ngOnInit(): void {
    this.productService.getAll().subscribe((data) => (this.products = data));
  }
}