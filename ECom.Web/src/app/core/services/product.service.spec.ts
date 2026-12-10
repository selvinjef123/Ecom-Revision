import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ProductService } from './product.service';
import { environment } from '../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should perform full CRUD HTTP requests', () => {
    service.create({
      name: 'Mouse',
      price: 50,
      stockQuantity: 10,
      categoryId: 1
    }).subscribe((res) => expect(res.id).toBe(1));

    const postReq = httpMock.expectOne(`${environment.apiUrl}/products`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush({
      id: 1,
      name: 'Mouse',
      price: 50,
      stockQuantity: 10,
      categoryId: 1,
      categoryName: 'Accessories'
    });

    service.update(1, {
      name: 'Gaming Mouse',
      price: 60,
      stockQuantity: 8,
      categoryId: 1
    }).subscribe();
    const putReq = httpMock.expectOne(`${environment.apiUrl}/products/1`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush(null);

    service.delete(1).subscribe();
    const delReq = httpMock.expectOne(`${environment.apiUrl}/products/1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });
});
