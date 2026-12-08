export type UserRole = 'Customer' | 'Admin';

export interface AuthResponse {
  token: string;
  email: string;
  fullName: string;
  role: UserRole;
  expiresAt: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface RegisterRequest {
  fullName: string;
  email: string;
  password: string;
  role: UserRole;
}