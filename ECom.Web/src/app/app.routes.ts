import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { authGuard, roleGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  {
    path: 'login',
    loadComponent: () => import('./features/auth/login.component').then((m) => m.LoginComponent)
  },
  {
    path: 'register',
    loadComponent: () => import('./features/auth/register.component').then((m) => m.RegisterComponent)
  },
  {
    path: 'customer',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/portals/customer/customer-portal.component').then((m) => m.CustomerPortalComponent)
  },
  {
    path: 'cart',
    canActivate: [authGuard],
    loadComponent: () => import('./features/cart/cart.component').then((m) => m.CartComponent)
  },
  {
    path: 'checkout',
    canActivate: [authGuard],
    loadComponent: () => import('./features/checkout/checkout.component').then((m) => m.CheckoutComponent)
  },
  {
    path: 'orders',
    canActivate: [authGuard],
    loadComponent: () => import('./features/orders/order-history.component').then((m) => m.OrderHistoryComponent)
  },
  {
    path: 'orders/confirmation/:id',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/orders/order-confirmation.component').then((m) => m.OrderConfirmationComponent)
  },
  {
    path: 'orders/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./features/orders/order-details.component').then((m) => m.OrderDetailsComponent)
  },
  {
    path: 'admin',
    canActivate: [authGuard, roleGuard('Admin')],
    loadComponent: () =>
      import('./features/portals/admin/admin-portal.component').then((m) => m.AdminPortalComponent),
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/admin-dashboard.component').then((m) => m.AdminDashboardComponent)
      },
      {
        path: 'inventory',
        loadComponent: () =>
          import('./features/admin/inventory/inventory-management.component').then((m) => m.InventoryManagementComponent)
      },
      {
        path: 'categories',
        loadComponent: () =>
          import('./features/categories/category-list.component').then((m) => m.CategoryListComponent)
      },
      {
        path: 'products',
        loadComponent: () =>
          import('./features/products/product-list.component').then((m) => m.ProductListComponent)
      },
      {
     path: 'orders',
     loadComponent: () =>
       import('./features/admin/orders/admin-orders.component').then((m) => m.AdminOrdersComponent)
   },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },
  { path: '**', redirectTo: '' }
];