import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../core/services/product.service';
import { CategoryService } from '../../core/services/category.service';
import { Product, CreateProductRequest } from '../../core/models/product.model';
import { Category } from '../../core/models/category.model';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="padding: 1.5rem;">
      <h2>Products</h2>

      <form (ngSubmit)="saveProduct()" style="display: flex; flex-wrap: wrap; gap: 0.5rem; margin-bottom: 1.5rem;">
        <input
          type="text"
          [(ngModel)]="form.name"
          name="name"
          placeholder="Product Name"
          required
          style="padding: 0.5rem;"
        />
        <input
          type="text"
          [(ngModel)]="form.description"
          name="description"
          placeholder="Description"
          style="padding: 0.5rem;"
        />
        <input
          type="number"
          [(ngModel)]="form.price"
          name="price"
          placeholder="Price"
          min="0.01"
          step="0.01"
          required
          style="padding: 0.5rem; width: 110px;"
        />
        <select [(ngModel)]="form.categoryId" name="categoryId" required style="padding: 0.5rem;">
          <option [ngValue]="0" disabled>Select Category</option>
          @for (cat of categories; track cat.id) {
            <option [ngValue]="cat.id">{{ cat.name }}</option>
          }
        </select>

        <button type="submit" style="padding: 0.5rem 1rem;">
          {{ editingId ? 'Update' : 'Add Product' }}
        </button>
        @if (editingId) {
          <button type="button" (click)="resetForm()" style="padding: 0.5rem 1rem;">Cancel</button>
        }
      </form>

      @if (errorMessage) {
        <p style="color: #b91c1c;">{{ errorMessage }}</p>
      }

      <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Category</th>
            <th>Price</th>
            <th>Description</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (prod of products; track prod.id) {
            <tr>
              <td>{{ prod.id }}</td>
              <td>{{ prod.name }}</td>
              <td>{{ prod.categoryName || prod.categoryId }}</td>
              <td>{{ prod.price | currency }}</td>
              <td>{{ prod.description || '-' }}</td>
              <td>
                <button (click)="editProduct(prod)" style="margin-right: 0.5rem;">Edit</button>
                <button (click)="deleteProduct(prod.id)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr>
              <td colspan="6" style="text-align: center;">No products found.</td>
            </tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class ProductListComponent implements OnInit {
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  products: Product[] = [];
  categories: Category[] = [];
  form: CreateProductRequest = { name: '', description: '', price: 0, categoryId: 0 };
  editingId: number | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => (this.categories = data)
    });
  }

  loadProducts(): void {
    this.productService.getAll().subscribe({
      next: (data) => (this.products = data),
      error: (err) => (this.errorMessage = err.error?.message || 'Failed to load products')
    });
  }

  saveProduct(): void {
    if (!this.form.name.trim() || this.form.categoryId <= 0 || this.form.price <= 0) return;
    this.errorMessage = '';

    if (this.editingId) {
      this.productService.update(this.editingId, this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadProducts();
        },
        error: (err) => (this.errorMessage = err.error?.message || 'Failed to update product')
      });
    } else {
      this.productService.create(this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadProducts();
        },
        error: (err) => (this.errorMessage = err.error?.message || 'Failed to create product')
      });
    }
  }

  editProduct(prod: Product): void {
    this.editingId = prod.id;
    this.form = {
      name: prod.name,
      description: prod.description ?? '',
      price: prod.price,
      categoryId: prod.categoryId
    };
  }

  deleteProduct(id: number): void {
    this.errorMessage = '';
    this.productService.delete(id).subscribe({
      next: () => this.loadProducts(),
      error: (err) => (this.errorMessage = err.error?.message || 'Failed to delete product')
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = { name: '', description: '', price: 0, categoryId: 0 };
  }
}