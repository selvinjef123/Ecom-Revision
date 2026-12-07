import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductListComponent } from './product-list.component';
import { environment } from '../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('ProductListComponent', () => {
  let component: ProductListComponent;
  let fixture: ComponentFixture<ProductListComponent>;
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    fixture = TestBed.createComponent(ProductListComponent);
    component = fixture.componentInstance;
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should load categories and products on init', () => {
    fixture.detectChanges();

    const catReq = httpMock.expectOne(`${environment.apiUrl}/categories`);
    const prodReq = httpMock.expectOne(`${environment.apiUrl}/products`);

    catReq.flush([{ id: 1, name: 'Electronics' }]);
    prodReq.flush([{ id: 10, name: 'Laptop', price: 999.99, categoryId: 1, categoryName: 'Electronics' }]);

    expect(component.categories.length).toBe(1);
    expect(component.products.length).toBe(1);
    expect(component.products[0].name).toBe('Laptop');
  });
});