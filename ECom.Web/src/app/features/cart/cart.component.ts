import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertBannerComponent],
  template: `
    <div style="padding: 1.5rem; max-width: 900px; margin: 0 auto;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Shopping Cart</h2>
        <a routerLink="/customer">Back to Catalogue</a>
      </div>

      <app-alert-banner [message]="errorMessage" type="error" />

      @if (cartService.cart$ | async; as cart) {
        @if (cart.items.length > 0) {
          <table border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse;">
            <thead>
              <tr>
                <th>Product</th>
                <th>Unit Price</th>
                <th>Quantity</th>
                <th>Line Total</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              @for (item of cart.items; track item.id) {
                <tr>
                  <td>{{ item.productName }} <small style="color: #64748b;">({{ item.availableStock }} in stock)</small></td>
                  <td>{{ item.unitPrice | currency }}</td>
                  <td>
                    <button (click)="changeQty(item.id, item.quantity - 1)" [disabled]="item.quantity <= 1">-</button>
                    <span style="margin: 0 0.75rem;">{{ item.quantity }}</span>
                    <button (click)="changeQty(item.id, item.quantity + 1)" [disabled]="item.quantity >= item.availableStock">+</button>
                  </td>
                  <td>{{ item.lineTotal | currency }}</td>
                  <td><button (click)="remove(item.id)">Remove</button></td>
                </tr>
              }
            </tbody>
          </table>

          <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1.5rem;">
            <button (click)="clear()">Clear Cart</button>

            <div style="display: flex; align-items: center; gap: 1.25rem;">
              <h3 style="margin: 0;">Total ({{ cart.totalItems }} items): {{ cart.subtotal | currency }}</h3>
              <a
                routerLink="/checkout"
                style="padding: 0.6rem 1.25rem; background: #0284c7; color: white; text-decoration: none; border-radius: 6px; font-weight: 600;"
              >
                Proceed to Checkout
              </a>
            </div>
          </div>
        } @else {
          <p>Your shopping cart is empty. <a routerLink="/customer">Browse products</a>.</p>
        }
      }
    </div>
  `
})
export class CartComponent implements OnInit {
  cartService = inject(CartService);
  errorMessage = '';

  ngOnInit(): void {
    this.cartService.loadCart().subscribe({
      error: (err) => (this.errorMessage = err.error?.message || 'Failed to load cart')
    });
  }

  changeQty(itemId: number, quantity: number): void {
    this.errorMessage = '';
    this.cartService.updateQuantity(itemId, quantity).subscribe({
      error: (err) => (this.errorMessage = err.error?.message || 'Could not update quantity')
    });
  }

  remove(itemId: number): void {
    this.cartService.removeItem(itemId).subscribe();
  }

  clear(): void {
    this.cartService.clearCart().subscribe();
  }
}