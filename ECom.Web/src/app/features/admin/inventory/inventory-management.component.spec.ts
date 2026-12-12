import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { InventoryManagementComponent } from './inventory-management.component';
import { environment } from '../../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('InventoryManagementComponent', () => {
  let fixture: ComponentFixture<InventoryManagementComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [InventoryManagementComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(InventoryManagementComponent);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should load inventory and apply a stock adjustment', async () => {
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/inventory`).flush([
      {
        inventoryId: 1,
        productId: 10,
        productName: 'Keyboard',
        categoryName: 'Accessories',
        unitPrice: 75,
        availableStock: 4,
        reorderLevel: 5,
        isLowStock: true,
        isOutOfStock: false,
        lastUpdated: ''
      }
    ]);

    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Keyboard');

    fixture.componentInstance.adjustments[10] = 3;
    fixture.componentInstance.applyAdjustment(10);

    const req = httpMock.expectOne(`${environment.apiUrl}/inventory/10/adjust`);
    expect(req.request.method).toBe('PATCH');
    req.flush({
      inventoryId: 1,
      productId: 10,
      productName: 'Keyboard',
      categoryName: 'Accessories',
      unitPrice: 75,
      availableStock: 7,
      reorderLevel: 5,
      isLowStock: false,
      isOutOfStock: false,
      lastUpdated: ''
    });

    await fixture.whenStable();
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('stock to 7');
  });
});