import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { HealthResponse } from '../models/health.model';

@Injectable({ providedIn: 'root' })
export class HealthService {
  private http = inject(HttpClient);
  private baseUrl = `${environment.apiUrl}/health`;

  checkHealth(): Observable<HealthResponse> {
    return this.http.get<HealthResponse>(this.baseUrl);
  }
}