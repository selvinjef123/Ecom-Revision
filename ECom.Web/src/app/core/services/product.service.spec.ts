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

  it('should create and delete products via HttpClient', () => {
    service.create({ name: 'Monitor', price: 299, categoryId: 1 }).subscribe((res) => expect(res.id).toBe(10));
    const postReq = httpMock.expectOne(`${environment.apiUrl}/products`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ id: 10, name: 'Monitor', price: 299, categoryId: 1, categoryName: 'Tech' });

    service.delete(10).subscribe();
    const delReq = httpMock.expectOne(`${environment.apiUrl}/products/10`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });
});