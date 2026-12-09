import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, map, tap } from 'rxjs';
import { environment } from '../../../environments/environment.development';
import { Cart } from '../models/cart.model';

@Injectable({ providedIn: 'root' })
export class CartService {
  private http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/cart`;

  private readonly emptyCart: Cart = { id: 0, items: [], totalItems: 0, subtotal: 0 };
  private cartSubject = new BehaviorSubject<Cart>(this.emptyCart);

  cart$ = this.cartSubject.asObservable();
  cartCount$ = this.cart$.pipe(map((c) => c.totalItems));
  cartTotal$ = this.cart$.pipe(map((c) => c.subtotal));

  loadCart(): Observable<Cart> {
    return this.http.get<Cart>(this.baseUrl).pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  addItem(productId: number, quantity = 1): Observable<Cart> {
    return this.http
      .post<Cart>(`${this.baseUrl}/items`, { productId, quantity })
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  updateQuantity(itemId: number, quantity: number): Observable<Cart> {
    return this.http
      .put<Cart>(`${this.baseUrl}/items/${itemId}`, { quantity })
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  removeItem(itemId: number): Observable<Cart> {
    return this.http
      .delete<Cart>(`${this.baseUrl}/items/${itemId}`)
      .pipe(tap((cart) => this.cartSubject.next(cart)));
  }

  clearCart(): Observable<void> {
    return this.http.delete<void>(this.baseUrl).pipe(tap(() => this.cartSubject.next(this.emptyCart)));
  }
}