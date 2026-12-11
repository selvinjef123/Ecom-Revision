import { Injectable, computed, effect, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { InventoryItem } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class InventoryService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/inventory`;

  // Shared reactive state via Angular Signals
  readonly items = signal<InventoryItem[]>([]);
  readonly filterMode = signal<'all' | 'low' | 'out'>('all');
  readonly loading = signal(false);

  // Derived state via computed()
  readonly lowStockItems = computed(() => this.items().filter((i) => i.isLowStock));
  readonly outOfStockItems = computed(() => this.items().filter((i) => i.isOutOfStock));
  readonly totalStockUnits = computed(() =>
    this.items().reduce((sum, item) => sum + item.availableStock, 0)
  );

  readonly filteredItems = computed(() => {
    const mode = this.filterMode();
    if (mode === 'low') return this.lowStockItems();
    if (mode === 'out') return this.outOfStockItems();
    return this.items();
  });

  constructor() {
    // Side-effect logging whenever critical stock shortages change
    effect(() => {
      const outCount = this.outOfStockItems().length;
      if (outCount > 0) {
        console.warn(`[Inventory Alert] ${outCount} product(s) are completely out of stock.`);
      }
    });
  }

  loadAll(): Observable<InventoryItem[]> {
    this.loading.set(true);
    return this.http.get<InventoryItem[]>(this.baseUrl).pipe(
      tap({
        next: (list) => {
          this.items.set(list);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      })
    );
  }

  adjustStock(productId: number, quantityChange: number, reorderLevel?: number): Observable<InventoryItem> {
    return this.http
      .patch<InventoryItem>(`${this.baseUrl}/${productId}/adjust`, { quantityChange, reorderLevel })
      .pipe(
        tap((updated) => {
          this.items.update((list) =>
            list.map((item) => (item.productId === productId ? updated : item))
          );
        })
      );
  }
}