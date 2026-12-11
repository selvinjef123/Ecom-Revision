import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InventoryService } from '../../../core/services/inventory.service';
import { AlertBannerComponent } from '../../../shared/components/alert-banner.component';

@Component({
  selector: 'app-inventory-management',
  standalone: true,
  imports: [CommonModule, FormsModule, AlertBannerComponent],
  template: `
    <div>
      <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem;">
        <h2>Inventory Management (Total Units: {{ inventoryService.totalStockUnits() }})</h2>
        <div style="display: flex; gap: 0.5rem;">
          <button (click)="inventoryService.filterMode.set('all')">
            All ({{ inventoryService.items().length }})
          </button>
          <button (click)="inventoryService.filterMode.set('low')" style="background: #fef3c7;">
            Low Stock ({{ inventoryService.lowStockItems().length }})
          </button>
          <button (click)="inventoryService.filterMode.set('out')" style="background: #fee2e2;">
            Out of Stock ({{ inventoryService.outOfStockItems().length }})
          </button>
        </div>
      </div>

      <app-alert-banner [message]="bannerMessage" [type]="bannerType" />

      <table border="1" cellpadding="9" cellspacing="0" style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th>Product</th>
            <th>Category</th>
            <th>Available Stock</th>
            <th>Reorder Level</th>
            <th>Status</th>
            <th>Adjust Stock (+/-)</th>
          </tr>
        </thead>
        <tbody>
          @for (item of inventoryService.filteredItems(); track item.productId) {
            <tr>
              <td>{{ item.productName }}</td>
              <td>{{ item.categoryName }}</td>
              <td><strong>{{ item.availableStock }}</strong></td>
              <td>{{ item.reorderLevel }}</td>
              <td>
                @if (item.isOutOfStock) {
                  <span style="color: #dc2626; font-weight: 600;">Out of Stock</span>
                } @else if (item.isLowStock) {
                  <span style="color: #d97706; font-weight: 600;">Low Stock</span>
                } @else {
                  <span style="color: #16a34a;">Healthy</span>
                }
              </td>
              <td>
                <div style="display: flex; gap: 0.4rem; align-items: center;">
                  <input
                    type="number"
                    [(ngModel)]="adjustments[item.productId]"
                    placeholder="+10 or -2"
                    style="width: 90px; padding: 0.3rem;"
                  />
                  <button (click)="applyAdjustment(item.productId)" style="padding: 0.3rem 0.65rem; cursor: pointer;">
                    Apply
                  </button>
                </div>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="6">No inventory items in this view.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class InventoryManagementComponent implements OnInit {
  inventoryService = inject(InventoryService);

  adjustments: Record<number, number> = {};
  bannerMessage = '';
  bannerType: 'success' | 'error' = 'success';

  ngOnInit(): void {
    this.inventoryService.loadAll().subscribe();
  }

  applyAdjustment(productId: number): void {
    const delta = Number(this.adjustments[productId]);
    if (!delta) {
      this.bannerType = 'error';
      this.bannerMessage = 'Enter a non-zero positive or negative stock adjustment.';
      return;
    }

    this.inventoryService.adjustStock(productId, delta).subscribe({
      next: (updated) => {
        this.adjustments[productId] = 0;
        this.bannerType = 'success';
        this.bannerMessage = `Updated "${updated.productName}" stock to ${updated.availableStock}.`;
      },
      error: (err) => {
        this.bannerType = 'error';
        this.bannerMessage = err.error?.message || 'Stock adjustment failed.';
      }
    });
  }
}