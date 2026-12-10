import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';

@Component({
  selector: 'app-order-details',
  standalone: true,
  imports: [CommonModule, RouterLink, AlertBannerComponent],
  template: `
    <div style="max-width: 850px; margin: 1.5rem auto; padding: 0 1rem;">
      <a routerLink="/orders">&larr; Back to Order History</a>
      <app-alert-banner [message]="bannerMessage" [type]="bannerType" />

      @if (order) {
        <div style="display: flex; justify-content: space-between; align-items: center; margin-top: 1rem;">
          <h2>Order #{{ order.orderId }} — {{ order.orderStatus }}</h2>
          @if (order.orderStatus === 'Pending' || order.orderStatus === 'Confirmed') {
            <button (click)="cancel()" style="padding: 0.5rem 1rem; background: #dc2626; color: white; border: none; border-radius: 4px; cursor: pointer;">
              Cancel Order
            </button>
          }
        </div>

        <p><strong>Order Date:</strong> {{ order.orderDate | date:'medium' }}</p>
        <p><strong>Delivery Address:</strong> {{ order.deliveryAddress }}</p>
        @if (order.deliveryNotes) {
          <p><strong>Delivery Instructions:</strong> {{ order.deliveryNotes }}</p>
        }
        <p><strong>Payment:</strong> {{ order.payment?.paymentMethod }} — {{ order.payment?.paymentStatus }}</p>

        <table border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse; margin-top: 1rem;">
          <thead>
            <tr>
              <th>Product</th>
              <th>Historical Unit Price</th>
              <th>Quantity</th>
              <th>Line Total</th>
            </tr>
          </thead>
          <tbody>
            @for (item of order.items; track item.orderItemId) {
              <tr>
                <td>{{ item.productName }}</td>
                <td>{{ item.unitPrice | currency }}</td>
                <td>{{ item.quantity }}</td>
                <td>{{ item.lineTotal | currency }}</td>
              </tr>
            }
          </tbody>
        </table>

        <h3 style="text-align: right; margin-top: 1rem;">Grand Total: {{ order.totalAmount | currency }}</h3>
      }
    </div>
  `
})
export class OrderDetailsComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);

  order?: Order;
  bannerMessage = '';
  bannerType: 'success' | 'error' = 'success';

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.orderService.getOrderById(id).subscribe({
        next: (data) => (this.order = data),
        error: (err) => {
          this.bannerType = 'error';
          this.bannerMessage = err.error?.message || 'Unable to load order details.';
        }
      });
    }
  }

  cancel(): void {
    if (!this.order) return;
    this.orderService.cancelOrder(this.order.orderId).subscribe({
      next: (updated) => {
        this.order = updated;
        this.bannerType = 'success';
        this.bannerMessage = 'Order cancelled and inventory restored.';
      },
      error: (err) => {
        this.bannerType = 'error';
        this.bannerMessage = err.error?.message || 'Unable to cancel order.';
      }
    });
  }
}