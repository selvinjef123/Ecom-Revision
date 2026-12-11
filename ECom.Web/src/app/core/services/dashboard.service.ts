import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { DashboardSummary } from '../models/admin.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/dashboard`;

  readonly summary = signal<DashboardSummary | null>(null);
  readonly loading = signal(false);

  loadSummary(): Observable<DashboardSummary> {
    this.loading.set(true);
    return this.http.get<DashboardSummary>(`${this.baseUrl}/summary`).pipe(
      tap({
        next: (data) => {
          this.summary.set(data);
          this.loading.set(false);
        },
        error: () => this.loading.set(false)
      })
    );
  }
}