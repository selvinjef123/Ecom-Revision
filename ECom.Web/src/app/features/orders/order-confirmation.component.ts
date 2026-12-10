import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { OrderService } from '../../core/services/order.service';
import { Order } from '../../core/models/order.model';

@Component({
  selector: 'app-order-confirmation',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div style="max-width: 700px; margin: 2rem auto; padding: 1.5rem; border: 1px solid #86efac; background: #f0fdf4; border-radius: 8px;">
      @if (order) {
        <h2 style="color: #166534;">Order Confirmed! (#{{ order.orderId }})</h2>
        <p>Thank you for your purchase. Your order status is <strong>{{ order.orderStatus }}</strong>.</p>
        <p><strong>Payment:</strong> {{ order.payment?.paymentMethod }} ({{ order.payment?.paymentStatus }})
          @if (order.payment?.transactionReference) { — Ref: <code>{{ order.payment?.transactionReference }}</code> }
        </p>
        <p><strong>Deliver To:</strong> {{ order.deliveryAddress }}</p>
        <p><strong>Total Paid:</strong> {{ order.totalAmount | currency }}</p>

        <div style="display: flex; gap: 1rem; margin-top: 1.5rem;">
          <a [routerLink]="['/orders', order.orderId]">View Order Details</a>
          <a routerLink="/orders">View Order History</a>
          <a routerLink="/customer">Continue Shopping</a>
        </div>
      }
    </div>
  `
})
export class OrderConfirmationComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private orderService = inject(OrderService);
  order?: Order;

  ngOnInit(): void {
    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (id) {
      this.orderService.getOrderById(id).subscribe((data) => (this.order = data));
    }
  }
}