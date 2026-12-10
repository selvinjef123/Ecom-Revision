import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-order-history',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="max-width: 960px; margin: 1.5rem auto; padding: 0 1rem;">
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>My Order History</h2>
        <a routerLink="/customer">Back to Storefront</a>
      </div>

      @if (orders.length > 0) {
        <table border="1" cellpadding="10" cellspacing="0" style="width: 100%; border-collapse: collapse;">
          <thead>
            <tr>
              <th>Order #</th>
              <th>Date</th>
              <th>Items</th>
              <th>Total</th>
              <th>Status</th>
              <th>Payment</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            @for (o of orders; track o.orderId) {
              <tr>
                <td>#{{ o.orderId }}</td>
                <td>{{ o.orderDate | date:'medium' }}</td>
                <td>{{ o.items.length }}</td>
                <td>{{ o.totalAmount | currency }}</td>
                <td><strong>{{ o.orderStatus }}</strong></td>
                <td>{{ o.payment?.paymentMethod }} ({{ o.payment?.paymentStatus }})</td>
                <td><a [routerLink]="['/orders', o.orderId]">View Details</a></td>
              </tr>
            }
          </tbody>
        </table>
      } @else {
        <p>You have not placed any orders yet. <a routerLink="/customer">Start shopping</a>.</p>
      }
    </div>
  `
})
export class OrderHistoryComponent implements OnInit {
  private orderService = inject(OrderService);
  orders: Order[] = [];

  ngOnInit(): void {
    this.orderService.getMyOrders().subscribe((data) => (this.orders = data));
  }
}