import { Component, inject } from '@angular/core';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { UserRole } from '../../core/models/auth.model';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink, AlertBannerComponent],
  template: `
    <div style="max-width: 400px; margin: 2rem auto; padding: 1.5rem; border: 1px solid #cbd5e1; border-radius: 8px;">
      <h2>Create Account</h2>
      <app-alert-banner [message]="errorMessage" type="error" />

      <form [formGroup]="form" (ngSubmit)="submit()" style="display: flex; flex-direction: column; gap: 0.75rem;">
        <input type="text" formControlName="fullName" placeholder="Full Name" style="padding: 0.5rem;" />
        <input type="email" formControlName="email" placeholder="Email" style="padding: 0.5rem;" />
        <input type="password" formControlName="password" placeholder="Password (min 6 chars)" style="padding: 0.5rem;" />
        <select formControlName="role" style="padding: 0.5rem;">
          <option value="Customer">Customer</option>
          <option value="Admin">Admin</option>
        </select>
        <button type="submit" [disabled]="form.invalid" style="padding: 0.6rem;">Register</button>
      </form>
      <p style="margin-top: 1rem;">Already registered? <a routerLink="/login">Sign in</a></p>
    </div>
  `
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  errorMessage = '';
  form = this.fb.nonNullable.group({
    fullName: ['', [Validators.required, Validators.minLength(2)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['Customer' as UserRole, Validators.required]
  });

  submit(): void {
    if (this.form.invalid) return;
    this.auth.register(this.form.getRawValue()).subscribe({
      next: (res) => this.router.navigate([res.role === 'Admin' ? '/admin' : '/customer']),
      error: (err) => (this.errorMessage = err.error?.message || 'Registration failed')
    });
  }
}