import { Injectable, computed, signal } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class UiStateService {
  private readonly activeRequests = signal(0);
  readonly isLoading = computed(() => this.activeRequests() > 0);
  readonly globalError = signal<string | null>(null);

  startRequest(): void {
    this.activeRequests.update((n) => n + 1);
  }

  endRequest(): void {
    this.activeRequests.update((n) => Math.max(0, n - 1));
  }

  showError(message: string): void {
    this.globalError.set(message);
  }

  clearError(): void {
    this.globalError.set(null);
  }
}