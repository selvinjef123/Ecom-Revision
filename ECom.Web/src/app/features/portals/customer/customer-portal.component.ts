import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { BehaviorSubject, Observable, debounceTime, distinctUntilChanged, switchMap } from 'rxjs';
import { ProductService } from '../../../core/services/product.service';
import { CategoryService } from '../../../core/services/category.service';
import { CartService } from '../../../core/services/cart.service';
import { AuthService } from '../../../core/services/auth.service';
import { PagedResult, Product, ProductQueryParams } from '../../../core/models/product.model';
import { Category } from '../../../core/models/category.model';
import { HighlightPriceDirective } from '../../../shared/directives/highlight-price.directive';
import { AlertBannerComponent } from '../../../shared/components/alert-banner.component';

@Component({
  selector: 'app-customer-portal',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, HighlightPriceDirective, AlertBannerComponent],
  template: `
    <div style="padding: 1.5rem;">
      <header style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Product Catalogue — {{ auth.currentUser()?.fullName }}</h2>
        <div style="display: flex; gap: 1rem; align-items: center;">
          <a routerLink="/cart" style="font-weight: 600;">
            Cart ({{ cartService.cartCount$ | async }} items — {{ cartService.cartTotal$ | async | currency }})
          </a>
        </div>
      </header>

      <app-alert-banner [message]="bannerMessage" [type]="bannerType" />

      <!-- Search, Filter & Sort Controls -->
      <div style="display: flex; flex-wrap: wrap; gap: 0.75rem; margin-bottom: 1.5rem;">
        <input
          type="text"
          [(ngModel)]="filters.search"
          (ngModelChange)="onFilterChange()"
          placeholder="Search products..."
          style="padding: 0.5rem; min-width: 220px;"
        />

        <select [(ngModel)]="filters.categoryId" (ngModelChange)="onFilterChange()" style="padding: 0.5rem;">
          <option [ngValue]="undefined">All Categories</option>
          @for (c of categories; track c.id) {
            <option [ngValue]="c.id">{{ c.name }}</option>
          }
        </select>

        <input
          type="number"
          [(ngModel)]="filters.minPrice"
          (ngModelChange)="onFilterChange()"
          placeholder="Min Price"
          style="padding: 0.5rem; width: 100px;"
        />
        <input
          type="number"
          [(ngModel)]="filters.maxPrice"
          (ngModelChange)="onFilterChange()"
          placeholder="Max Price"
          style="padding: 0.5rem; width: 100px;"
        />

        <select [(ngModel)]="filters.sortBy" (ngModelChange)="onFilterChange()" style="padding: 0.5rem;">
          <option value="newest">Newest</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name">Name (A-Z)</option>
        </select>
      </div>

      <!-- Results Grid via Async Pipe -->
      @if (results$ | async; as paged) {
        <div style="display: grid; grid-template-columns: repeat(auto-fill, minmax(230px, 1fr)); gap: 1rem;">
          @for (p of paged.items; track p.id) {
            <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1rem; display: flex; flex-direction: column; justify-content: space-between;">
              <div>
                <small style="color: #64748b;">{{ p.categoryName }}</small>
                <h3 style="margin: 0.25rem 0;">{{ p.name }}</h3>
                <p [appHighlightPrice]="p.price">{{ p.price | currency }}</p>
                <p style="font-size: 0.85rem; color: #475569;">{{ p.description || 'No description' }}</p>
              </div>
              <div style="margin-top: 0.75rem;">
                <small style="display: block; margin-bottom: 0.4rem;">Stock: {{ p.stockQuantity }}</small>
                <button
                  (click)="addToCart(p)"
                  [disabled]="p.stockQuantity <= 0"
                  style="width: 100%; padding: 0.5rem; cursor: pointer;"
                >
                  {{ p.stockQuantity > 0 ? 'Add to Cart' : 'Out of Stock' }}
                </button>
              </div>
            </div>
          } @empty {
            <p>No products match your search criteria.</p>
          }
        </div>

        <!-- Pagination Bar -->
        @if (paged.totalPages > 1) {
          <div style="display: flex; gap: 0.75rem; align-items: center; margin-top: 1.5rem;">
            <button (click)="goToPage(paged.page - 1)" [disabled]="paged.page <= 1">Previous</button>
            <span>Page {{ paged.page }} of {{ paged.totalPages }} ({{ paged.totalCount }} total)</span>
            <button (click)="goToPage(paged.page + 1)" [disabled]="paged.page >= paged.totalPages">Next</button>
          </div>
        }
      }
    </div>
  `
})
export class CustomerPortalComponent implements OnInit {
  auth = inject(AuthService);
  cartService = inject(CartService);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  categories: Category[] = [];
  filters: ProductQueryParams = { search: '', sortBy: 'newest', page: 1, pageSize: 8 };
  bannerMessage = '';
  bannerType: 'success' | 'error' = 'success';

  private querySubject = new BehaviorSubject<ProductQueryParams>({ ...this.filters });
  results$: Observable<PagedResult<Product>> = this.querySubject.pipe(
    debounceTime(250),
    distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
    switchMap((params) => this.productService.search(params))
  );

  ngOnInit(): void {
    this.categoryService.getAll().subscribe((data) => (this.categories = data));
    this.cartService.loadCart().subscribe();
  }

  onFilterChange(): void {
    this.filters.page = 1;
    this.querySubject.next({ ...this.filters });
  }

  goToPage(page: number): void {
    this.filters.page = page;
    this.querySubject.next({ ...this.filters });
  }

  addToCart(product: Product): void {
    this.cartService.addItem(product.id, 1).subscribe({
      next: () => {
        this.bannerType = 'success';
        this.bannerMessage = `Added "${product.name}" to cart.`;
      },
      error: (err) => {
        this.bannerType = 'error';
        this.bannerMessage = err.error?.message || 'Unable to add item';
      }
    });
  }
}