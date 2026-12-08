import { TestBed } from '@angular/core/testing';
import { provideRouter, UrlTree } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { authGuard, roleGuard } from './auth.guard';
import { AuthService } from '../services/auth.service';
import { describe, it, expect, beforeEach } from 'vitest';

describe('authGuard & roleGuard', () => {
  let authService: AuthService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [provideRouter([]), provideHttpClient()]
    });
    authService = TestBed.inject(AuthService);
  });

  it('should redirect unauthenticated users to /login', () => {
    const result = TestBed.runInInjectionContext(() => authGuard({} as any, {} as any));
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe('/login');
  });

  it('should block Customer from Admin roleGuard and redirect to /customer', () => {
    authService.currentUser.set({
      token: 'tok',
      email: 'c@test.com',
      fullName: 'Cust',
      role: 'Customer',
      expiresAt: '2026-12-09T00:00:00Z'
    });

    const guard = roleGuard('Admin');
    const result = TestBed.runInInjectionContext(() => guard({} as any, {} as any));
    expect(result instanceof UrlTree).toBe(true);
    expect((result as UrlTree).toString()).toBe('/customer');
  });
});