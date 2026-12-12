import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { OrderService } from '../../../core/services/order.service';
import { Order } from '../../../core/models/order.model';
import { AlertBannerComponent } from '../../../shared/components/alert-banner.component';

@Component({
  selector: 'app-admin-orders',
  standalone: true,
  imports: [CommonModule, AlertBannerComponent],
  template: `
    <div>
      <h2>Manage Customer Orders</h2>
      <app-alert-banner [message]="bannerMessage" [type]="bannerType" />

      @if (orders().length > 0) {
        <table border="1" cellpadding="9" cellspacing="0" style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Customer ID</th>
              <th>Date</th>
              <th>Total</th>
              <th>Payment</th>
              <th>Current Status</th>
              <th>Update Status</th>
            </tr>
          </thead>
          <tbody>
            @for (o of orders(); track o.orderId) {
              <tr>
                <td>#{{ o.orderId }}</td>
                <td>User #{{ o.userId }}</td>
                <td>{{ o.orderDate | date:'short' }}</td>
                <td>{{ o.totalAmount | currency }}</td>
                <td>{{ o.payment?.paymentMethod }} ({{ o.payment?.paymentStatus }})</td>
                <td><strong>{{ o.orderStatus }}</strong></td>
                <td>
                  <select
                    [value]="o.orderStatus"
                    [disabled]="o.orderStatus === 'Cancelled' || o.orderStatus === 'Delivered'"
                    (change)="onStatusChange(o.orderId, $any($event.target).value)"
                    aria-label="Order status selector"
                    style="padding: 0.35rem;"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Confirmed">Confirmed</option>
                    <option value="Shipped">Shipped</option>
                    <option value="Delivered">Delivered</option>
                    <option value="Cancelled" disabled>Cancelled</option>
                  </select>
                </td>
              </tr>
            }
          </tbody>
        </table>
      } @else {
        <p>No customer orders found.</p>
      }
    </div>
  `
})
export class AdminOrdersComponent implements OnInit {
  private orderService = inject(OrderService);

  readonly orders = signal<Order[]>([]);
  bannerMessage = '';
  bannerType: 'success' | 'error' = 'success';

  ngOnInit(): void {
    this.orderService.getAllOrders().subscribe((data) => this.orders.set(data));
  }

  onStatusChange(orderId: number, status: string): void {
    this.orderService.updateOrderStatus(orderId, status).subscribe({
      next: (updated) => {
        this.orders.update((orders) =>
          orders.map((o) => (o.orderId === orderId ? updated : o))
        );
        this.bannerType = 'success';
        this.bannerMessage = `Order #${orderId} updated to ${updated.orderStatus}.`;
      },
      error: (err) => {
        this.bannerType = 'error';
        this.bannerMessage = err.error?.message || 'Status update failed.';
      }
    });
  }
}