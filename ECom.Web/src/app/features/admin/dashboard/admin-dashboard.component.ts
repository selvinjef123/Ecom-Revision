import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DashboardService } from '../../../core/services/dashboard.service';
import { InventoryService } from '../../../core/services/inventory.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Admin Executive Dashboard</h2>
        <button (click)="refresh()" style="padding: 0.45rem 0.9rem; cursor: pointer;">Refresh Metrics</button>
      </div>

      @if (dashboardService.summary(); as s) {
        <!-- 4 Core KPI Summary Cards -->
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 1.5rem;">
          <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1rem; background: #f8fafc;">
            <small style="color: #64748b;">Total Active Sales</small>
            <h2 style="margin: 0.35rem 0; color: #0f172a;">{{ s.totalSales | currency }}</h2>
          </div>

          <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1rem; background: #f8fafc;">
            <small style="color: #64748b;">Total Orders</small>
            <h2 style="margin: 0.35rem 0; color: #0f172a;">{{ s.totalOrders }}</h2>
          </div>

          <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1rem; background: #f8fafc;">
            <small style="color: #64748b;">Catalogue Products</small>
            <h2 style="margin: 0.35rem 0; color: #0f172a;">{{ s.totalProducts }}</h2>
          </div>

          <div style="border: 1px solid #cbd5e1; border-radius: 8px; padding: 1rem; background: #f8fafc;">
            <small style="color: #64748b;">Registered Customers</small>
            <h2 style="margin: 0.35rem 0; color: #0f172a;">{{ s.totalCustomers }}</h2>
          </div>
        </div>

        <!-- Low Stock & Out of Stock Alert Banner -->
        @if (s.lowStockCount > 0 || s.outOfStockCount > 0) {
          <div style="padding: 0.9rem 1.1rem; background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; margin-bottom: 1.5rem; display: flex; justify-content: space-between; align-items: center;">
            <span>
              <strong>Stock Alerts:</strong> {{ s.lowStockCount }} low-stock item(s) and {{ s.outOfStockCount }} out-of-stock item(s).
            </span>
            <a routerLink="/admin/inventory" style="font-weight: 600; color: #b45309;">Manage Inventory &rarr;</a>
          </div>
        }

        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1.5rem;">
          <!-- Order Status Summary -->
          <div>
            <h3>Orders by Status</h3>
            <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr>
                  <th>Status</th>
                  <th>Count</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                @for (row of s.ordersByStatus; track row.status) {
                  <tr>
                    <td>{{ row.status }}</td>
                    <td>{{ row.orderCount }}</td>
                    <td>{{ row.totalRevenue | currency }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="3">No orders recorded yet.</td></tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Top Selling Products -->
          <div>
            <h3>Top Selling Products</h3>
            <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Units Sold</th>
                  <th>Revenue</th>
                </tr>
              </thead>
              <tbody>
                @for (prod of s.topSellingProducts; track prod.productId) {
                  <tr>
                    <td>{{ prod.productName }}</td>
                    <td>{{ prod.unitsSold }}</td>
                    <td>{{ prod.revenue | currency }}</td>
                  </tr>
                } @empty {
                  <tr><td colspan="3">No product sales yet.</td></tr>
                }
              </tbody>
            </table>
          </div>
        </div>
      }
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  dashboardService = inject(DashboardService);
  inventoryService = inject(InventoryService);

  ngOnInit(): void {
    this.refresh();
  }

  refresh(): void {
    this.dashboardService.loadSummary().subscribe();
    this.inventoryService.loadAll().subscribe();
  }
}