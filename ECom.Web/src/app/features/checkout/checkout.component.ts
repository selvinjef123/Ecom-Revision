import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormGroup, FormControl, FormArray, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CartService } from '../../core/services/cart.service';
import { OrderService } from '../../core/services/order.service';
import { AuthService } from '../../core/services/auth.service';
import { postalCodeValidator, noPoBoxValidator } from '../../core/validators/checkout.validators';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, AlertBannerComponent],
  template: `
    <div style="max-width: 960px; margin: 1.5rem auto; padding: 0 1rem; display: grid; grid-template-columns: 1.3fr 1fr; gap: 2rem;">
      <!-- Delivery & Payment Form -->
      <div>
        <h2>Checkout & Delivery Details</h2>
        <app-alert-banner [message]="errorMessage" type="error" />

        <form [formGroup]="checkoutForm" (ngSubmit)="placeOrder()" style="display: flex; flex-direction: column; gap: 0.85rem;">
          <div>
            <label>Recipient Full Name *</label>
            <input formControlName="fullName" style="width: 100%; padding: 0.5rem;" />
            @if (checkoutForm.controls.fullName.touched && checkoutForm.controls.fullName.invalid) {
              <small style="color: #b91c1c;">Full name is required (min 2 characters).</small>
            }
          </div>

          <div>
            <label>10-Digit Phone Number *</label>
            <input formControlName="phoneNumber" placeholder="9876543210" style="width: 100%; padding: 0.5rem;" />
            @if (checkoutForm.controls.phoneNumber.touched && checkoutForm.controls.phoneNumber.invalid) {
              <small style="color: #b91c1c;">Enter a valid 10-digit phone number.</small>
            }
          </div>

          <div>
            <label>Street Address *</label>
            <input formControlName="streetAddress" placeholder="House/Flat No, Street Name" style="width: 100%; padding: 0.5rem;" />
            @if (checkoutForm.controls.streetAddress.touched && checkoutForm.controls.streetAddress.hasError('poBoxNotAllowed')) {
              <small style="color: #b91c1c;">P.O. Box addresses are not supported for courier delivery.</small>
            } @else if (checkoutForm.controls.streetAddress.touched && checkoutForm.controls.streetAddress.invalid) {
              <small style="color: #b91c1c;">Street address must be at least 5 characters.</small>
            }
          </div>

          <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
            <div>
              <label>City *</label>
              <input formControlName="city" style="width: 100%; padding: 0.5rem;" />
            </div>
            <div>
              <label>Postal Code *</label>
              <input formControlName="postalCode" placeholder="600001" style="width: 100%; padding: 0.5rem;" />
              @if (checkoutForm.controls.postalCode.touched && checkoutForm.controls.postalCode.hasError('invalidPostalCode')) {
                <small style="color: #b91c1c;">Enter a valid 5 or 6 digit PIN/ZIP code.</small>
              }
            </div>
          </div>

          <!-- Dynamic FormArray for Delivery Instructions -->
          <div formArrayName="deliveryInstructions" style="border: 1px dashed #94a3b8; padding: 0.75rem; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.5rem;">
              <strong>Delivery Instructions (Optional)</strong>
              <button type="button" (click)="addInstruction()">+ Add Note</button>
            </div>
            @for (ctrl of deliveryInstructions.controls; track $index) {
              <div style="display: flex; gap: 0.5rem; margin-bottom: 0.4rem;">
                <input [formControlName]="$index" placeholder="e.g., Leave with security guard" style="flex: 1; padding: 0.4rem;" />
                <button type="button" (click)="removeInstruction($index)">Remove</button>
              </div>
            }
          </div>

          <div>
            <label>Payment Method *</label>
            <select formControlName="paymentMethod" style="width: 100%; padding: 0.5rem;">
              <option value="Card">Credit / Debit Card (Instant Simulated)</option>
              <option value="UPI">UPI (Instant Simulated)</option>
              <option value="NetBanking">Net Banking (Instant Simulated)</option>
              <option value="COD">Cash on Delivery</option>
            </select>
          </div>

          <label style="display: flex; align-items: center; gap: 0.5rem; font-size: 0.9rem; color: #475569;">
            <input type="checkbox" formControlName="simulatePaymentFailure" />
            Simulate payment gateway decline (test rollback)
          </label>

          <button type="submit" [disabled]="checkoutForm.invalid || submitting" style="padding: 0.75rem; font-weight: 600; cursor: pointer;">
            {{ submitting ? 'Processing Order...' : 'Place Order' }}
          </button>
        </form>
      </div>

      <!-- Order Summary Panel -->
      <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1.25rem; height: fit-content;">
        <h3>Order Summary</h3>
        @if (cartService.cart$ | async; as cart) {
          @if (cart.items.length > 0) {
            @for (item of cart.items; track item.id) {
              <div style="display: flex; justify-content: space-between; padding: 0.5rem 0; border-bottom: 1px solid #e2e8f0;">
                <span>{{ item.productName }} x {{ item.quantity }}</span>
                <strong>{{ item.lineTotal | currency }}</strong>
              </div>
            }
            <div style="display: flex; justify-content: space-between; margin-top: 1rem; font-size: 1.15rem;">
              <strong>Total ({{ cart.totalItems }} items):</strong>
              <strong>{{ cart.subtotal | currency }}</strong>
            </div>
          } @else {
            <p>Your cart is empty. <a routerLink="/customer">Add items first</a>.</p>
          }
        }
      </div>
    </div>
  `
})
export class CheckoutComponent implements OnInit {
  cartService = inject(CartService);
  private orderService = inject(OrderService);
  private auth = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';
  submitting = false;

  checkoutForm = new FormGroup({
    fullName: new FormControl(this.auth.currentUser()?.fullName ?? '', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    phoneNumber: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.pattern(/^\d{10}$/)]
    }),
    streetAddress: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(5), noPoBoxValidator()]
    }),
    city: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, Validators.minLength(2)]
    }),
    postalCode: new FormControl('', {
      nonNullable: true,
      validators: [Validators.required, postalCodeValidator()]
    }),
    paymentMethod: new FormControl('Card', {
      nonNullable: true,
      validators: [Validators.required]
    }),
    simulatePaymentFailure: new FormControl(false, { nonNullable: true }),
    deliveryInstructions: new FormArray<FormControl<string>>([])
  });

  get deliveryInstructions(): FormArray<FormControl<string>> {
    return this.checkoutForm.controls.deliveryInstructions;
  }

  addInstruction(): void {
    this.deliveryInstructions.push(new FormControl('', { nonNullable: true }));
  }

  removeInstruction(index: number): void {
    this.deliveryInstructions.removeAt(index);
  }

  ngOnInit(): void {
    this.cartService.loadCart().subscribe();
  }

  placeOrder(): void {
    if (this.checkoutForm.invalid) return;
    this.submitting = true;
    this.errorMessage = '';

    this.orderService.checkout(this.checkoutForm.getRawValue()).subscribe({
      next: (order) => {
        this.submitting = false;
        this.cartService.loadCart().subscribe(); // Reset navbar cart badge to 0
        this.router.navigate(['/orders/confirmation', order.orderId]);
      },
      error: (err) => {
        this.submitting = false;
        this.errorMessage = err.error?.message || 'Checkout failed.';
      }
    });
  }
}