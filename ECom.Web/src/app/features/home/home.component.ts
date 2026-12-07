import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HealthService } from '../../core/services/health.service';
import { HealthResponse } from '../../core/models/health.model';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div style="padding: 1.5rem;">
      <h2>System Connectivity Check</h2>

      @if (loading) {
        <p>Checking backend connection...</p>
      } @else if (errorMessage) {
        <div style="color: #b91c1c; padding: 1rem; border: 1px solid #b91c1c; border-radius: 6px;">
          <strong>Connection Failed:</strong> {{ errorMessage }}
        </div>
      } @else if (healthData) {
        <div style="color: #15803d; padding: 1rem; border: 1px solid #15803d; border-radius: 6px;">
          <p><strong>API Status:</strong> {{ healthData.status }}</p>
          <p><strong>SQL Server:</strong> {{ healthData.database }}</p>
          <p><strong>Server Time:</strong> {{ healthData.timestamp | date:'medium' }}</p>
        </div>
      }
    </div>
  `
})
export class HomeComponent implements OnInit {
  private healthService = inject(HealthService);

  loading = true;
  healthData: HealthResponse | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.healthService.checkHealth().subscribe({
      next: (res) => {
        this.healthData = res;
        this.loading = false;
      },
      error: (err) => {
        this.errorMessage = err.message || 'Unable to reach .NET Web API';
        this.loading = false;
      }
    });
  }
}