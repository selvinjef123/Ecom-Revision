import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AdminDashboardComponent } from './admin-dashboard.component';
import { environment } from '../../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('AdminDashboardComponent', () => {
  let fixture: ComponentFixture<AdminDashboardComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AdminDashboardComponent],
      providers: [provideHttpClient(), provideHttpClientTesting(), provideRouter([])]
    }).compileComponents();

    fixture = TestBed.createComponent(AdminDashboardComponent);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should render summary KPI cards from Dashboard API', () => {
    fixture.detectChanges();

    httpMock.expectOne(`${environment.apiUrl}/dashboard/summary`).flush({
      totalSales: 2500,
      totalOrders: 12,
      totalProducts: 8,
      totalCustomers: 5,
      lowStockCount: 1,
      outOfStockCount: 0,
      ordersByStatus: [{ status: 'Confirmed', orderCount: 12, totalRevenue: 2500 }],
      topSellingProducts: []
    });
    httpMock.expectOne(`${environment.apiUrl}/inventory`).flush([]);

    fixture.detectChanges();
    const text = fixture.nativeElement.textContent;
    expect(text).toContain('$2,500.00');
    expect(text).toContain('12');
    expect(text).toContain('Stock Alerts:');
  });
});