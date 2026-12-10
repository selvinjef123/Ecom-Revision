import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CartService } from './cart.service';
import { environment } from '../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('CartService (RxJS BehaviorSubject)', () => {
  let service: CartService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(CartService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should emit updated cartCount$ and cartTotal$ when adding an item', () => {
    let latestCount = 0;
    let latestTotal = 0;

    service.cartCount$.subscribe((c) => (latestCount = c));
    service.cartTotal$.subscribe((t) => (latestTotal = t));

    service.addItem(5, 2).subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/cart/items`);
    expect(req.request.method).toBe('POST');
    req.flush({
      id: 1,
      items: [{ id: 11, productId: 5, productName: 'Mouse', unitPrice: 50, quantity: 2, availableStock: 10, lineTotal: 100 }],
      totalItems: 2,
      subtotal: 100
    });

    expect(latestCount).toBe(2);
    expect(latestTotal).toBe(100);
  });
});