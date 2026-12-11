import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { CheckoutComponent } from './checkout.component';
import { CartService } from '../../core/services/cart.service';
import { describe, it, expect, beforeEach } from 'vitest';

describe('CheckoutComponent', () => {
  let component: CheckoutComponent;
  let fixture: ComponentFixture<CheckoutComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CheckoutComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(CheckoutComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should validate required delivery fields, custom postalCodeValidator, and noPoBoxValidator', () => {
    expect(component.checkoutForm.valid).toBe(false);

    component.checkoutForm.patchValue({
      fullName: 'Selvin',
      phoneNumber: '9876543210',
      streetAddress: 'P.O. Box 123',
      city: 'Chennai',
      postalCode: '12',
      paymentMethod: 'Card'
    });

    expect(component.checkoutForm.controls.streetAddress.hasError('poBoxNotAllowed')).toBe(true);
    expect(component.checkoutForm.controls.postalCode.hasError('invalidPostalCode')).toBe(true);

    component.checkoutForm.patchValue({
      streetAddress: '45 Mount Road',
      postalCode: '600002'
    });

    expect(component.checkoutForm.valid).toBe(true);
  });

  it('should dynamically add and remove delivery instruction controls in FormArray', () => {
    expect(component.deliveryInstructions.length).toBe(0);
    component.addInstruction();
    component.addInstruction();
    expect(component.deliveryInstructions.length).toBe(2);

    component.removeInstruction(0);
    expect(component.deliveryInstructions.length).toBe(1);
  });
});