import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { InventoryService } from './inventory.service';
import { environment } from '../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('InventoryService (Signals)', () => {
  let service: InventoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(InventoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should compute lowStockItems, outOfStockItems, and totalStockUnits reactively', () => {
    service.loadAll().subscribe();

    const req = httpMock.expectOne(`${environment.apiUrl}/inventory`);
    req.flush([
      { inventoryId: 1, productId: 1, productName: 'Monitor', categoryName: 'Tech', unitPrice: 300, availableStock: 2, reorderLevel: 5, isLowStock: true, isOutOfStock: false, lastUpdated: '' },
      { inventoryId: 2, productId: 2, productName: 'Mouse', categoryName: 'Tech', unitPrice: 25, availableStock: 0, reorderLevel: 5, isLowStock: false, isOutOfStock: true, lastUpdated: '' }
    ]);

    expect(service.totalStockUnits()).toBe(2);
    expect(service.lowStockItems().length).toBe(1);
    expect(service.outOfStockItems().length).toBe(1);

    service.filterMode.set('out');
    expect(service.filteredItems().length).toBe(1);
    expect(service.filteredItems()[0].productName).toBe('Mouse');
  });
});