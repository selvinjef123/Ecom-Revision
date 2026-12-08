import { Component, OnInit, inject } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../core/services/category.service';
import { Category, CreateCategoryRequest } from '../../core/models/category.model';
import { AlertBannerComponent } from '../../shared/components/alert-banner.component';
import { TruncateTextPipe } from '../../shared/pipes/truncate-text.pipe';

@Component({
  selector: 'app-category-list',
  standalone: true,
  imports: [CommonModule, FormsModule, AlertBannerComponent, TruncateTextPipe],
  template: `
    <div style="padding: 1.5rem;">
      <h2>Categories</h2>
      <app-alert-banner [message]="errorMessage" type="error" />

      <form (ngSubmit)="saveCategory()" style="display: flex; gap: 0.5rem; margin-bottom: 1.5rem;">
        <input type="text" [(ngModel)]="form.name" name="name" placeholder="Category Name" required style="padding: 0.5rem;" />
        <input type="text" [(ngModel)]="form.description" name="description" placeholder="Description" style="padding: 0.5rem;" />
        <button type="submit" style="padding: 0.5rem 1rem;">{{ editingId ? 'Update' : 'Add Category' }}</button>
        @if (editingId) {
          <button type="button" (click)="resetForm()" style="padding: 0.5rem 1rem;">Cancel</button>
        }
      </form>

      <table border="1" cellpadding="8" cellspacing="0" style="width: 100%; border-collapse: collapse;">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Description</th>
            <th>Products</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          @for (cat of categories; track cat.id) {
            <tr>
              <td>{{ cat.id }}</td>
              <td>{{ cat.name }}</td>
              <td>{{ cat.description | truncateText:45 }}</td>
              <td>{{ cat.productCount }}</td>
              <td>
                <button (click)="editCategory(cat)" style="margin-right: 0.5rem;">Edit</button>
                <button (click)="deleteCategory(cat.id)">Delete</button>
              </td>
            </tr>
          } @empty {
            <tr><td colspan="5" style="text-align: center;">No categories found.</td></tr>
          }
        </tbody>
      </table>
    </div>
  `
})
export class CategoryListComponent implements OnInit {
  private categoryService = inject(CategoryService);

  categories: Category[] = [];
  form: CreateCategoryRequest = { name: '', description: '' };
  editingId: number | null = null;
  errorMessage = '';

  ngOnInit(): void {
    this.loadCategories();
  }

  loadCategories(): void {
    this.categoryService.getAll().subscribe({
      next: (data) => (this.categories = data),
      error: (err) => (this.errorMessage = err.error?.message || 'Failed to load categories')
    });
  }

  saveCategory(): void {
    if (!this.form.name.trim()) return;
    this.errorMessage = '';

    if (this.editingId) {
      this.categoryService.update(this.editingId, this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadCategories();
        },
        error: (err: HttpErrorResponse) =>
          (this.errorMessage = err.error?.message || 'Failed to update category')
      });
    } else {
      this.categoryService.create(this.form).subscribe({
        next: () => {
          this.resetForm();
          this.loadCategories();
        },
        error: (err: HttpErrorResponse) =>
          (this.errorMessage = err.error?.message || 'Failed to create category')
      });
    }
  }

  editCategory(cat: Category): void {
    this.editingId = cat.id;
    this.form = { name: cat.name, description: cat.description ?? '' };
  }

  deleteCategory(id: number): void {
    this.errorMessage = '';
    this.categoryService.delete(id).subscribe({
      next: () => this.loadCategories(),
      error: (err) => (this.errorMessage = err.error?.message || 'Cannot delete category with products')
    });
  }

  resetForm(): void {
    this.editingId = null;
    this.form = { name: '', description: '' };
  }
}