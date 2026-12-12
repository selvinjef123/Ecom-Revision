import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AdminOrdersComponent } from './admin-orders.component';
import { environment } from '../../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('AdminOrdersComponent', () => {
  let fixture: ComponentFixture<AdminOrdersComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminOrdersComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminOrdersComponent);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should load all customer orders and patch status updates', async () => {
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/orders/all`).flush([
      {
        orderId: 101,
        userId: 4,
        orderDate: new Date().toISOString(),
        totalAmount: 500,
        orderStatus: 'Confirmed',
        deliveryAddress: 'Chennai',
        items: [],
        payment: { paymentId: 1, paymentMethod: 'Card', amount: 500, paymentStatus: 'Completed' }
      }
    ]);

    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.componentInstance.orders().length).toBe(1);
    expect(fixture.nativeElement.textContent).toContain('#101');

    fixture.componentInstance.onStatusChange(101, 'Shipped');
    const patchReq = httpMock.expectOne(`${environment.apiUrl}/orders/101/status`);
    expect(patchReq.request.method).toBe('PATCH');
    patchReq.flush({
      orderId: 101,
      userId: 4,
      orderDate: new Date().toISOString(),
      totalAmount: 500,
      orderStatus: 'Shipped',
      deliveryAddress: 'Chennai',
      items: []
    });

    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Shipped');
  });
});