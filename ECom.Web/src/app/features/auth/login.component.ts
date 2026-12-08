import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertBannerComponent],
  template: `
    <div style="max-width: 400px; margin: 2rem auto; padding: 1.5rem; border: 1px solid #cbd5e1; border-radius: 8px;">
      <h2>Sign In</h2>
      <app-alert-banner [message]="errorMessage" type="error" />

      <form [formGroup]="form" (ngSubmit)="submit()" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <input type="email" formControlName="email" placeholder="Email" style="padding: 0.5rem;" />
        <input type="password" formControlName="password" placeholder="Password" style="padding: 0.5rem;" />
        <button type="submit" [disabled]="form.invalid" style="padding: 0.6rem;">Login</button>
      </form>
      <p style="margin-top: 1rem;">No account? <a routerLink="/register">Register here</a></p>
    </div>
  `
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';
  form = this.fb.nonNullable.group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.auth.login(this.form.getRawValue()).subscribe({
      next: (res) => this.router.navigate([res.role === 'Admin' ? '/admin' : '/customer']),
      error: (err) => (this.errorMessage = err.error?.message || 'Login failed')
    });
  }
}