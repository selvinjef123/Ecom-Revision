import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { OrderService } from './order.service';
import { environment } from '../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('OrderService', () => {
  let service: OrderService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(OrderService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should post checkout request and handle gateway error responses', () => {
    let errorMsg = '';

    service.checkout({
      fullName: 'Selvin',
      phoneNumber: '9876543210',
      streetAddress: '45 Mount Road',
      city: 'Chennai',
      postalCode: '600002',
      paymentMethod: 'Card',
      simulatePaymentFailure: true
    }).subscribe({
      error: (err) => (errorMsg = err.error.message)
    });

    const req = httpMock.expectOne(`${environment.apiUrl}/orders/checkout`);
    expect(req.request.method).toBe('POST');
    req.flush({ message: 'Payment authorization declined' }, { status: 400, statusText: 'Bad Request' });

    expect(errorMsg).toBe('Payment authorization declined');
  });
});