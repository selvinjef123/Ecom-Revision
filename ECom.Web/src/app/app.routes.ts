import { Routes } from '@angular/router';
import { HomeComponent } from './features/home/home.component';
import { CategoryListComponent } from './features/categories/category-list.component';
import { ProductListComponent } from './features/products/product-list.component';

export const routes: Routes = [
  { path: '', component: HomeComponent },
  { path: 'categories', component: CategoryListComponent },
  { path: 'products', component: ProductListComponent },
  { path: '**', redirectTo: '' }
];