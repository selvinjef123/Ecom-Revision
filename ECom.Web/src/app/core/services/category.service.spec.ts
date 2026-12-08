import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { CategoryService } from './category.service';
import { environment } from '../../../environments/environment.development';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';

describe('CategoryService', () => {
  let service: CategoryService;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()]
    });
    service = TestBed.inject(CategoryService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should perform full CRUD HTTP requests', () => {
    service.create({ name: 'Audio' }).subscribe((res) => expect(res.id).toBe(1));
    const postReq = httpMock.expectOne(`${environment.apiUrl}/categories`);
    expect(postReq.request.method).toBe('POST');
    postReq.flush({ id: 1, name: 'Audio', productCount: 0 });

    service.update(1, { name: 'Pro Audio' }).subscribe();
    const putReq = httpMock.expectOne(`${environment.apiUrl}/categories/1`);
    expect(putReq.request.method).toBe('PUT');
    putReq.flush(null);

    service.delete(1).subscribe();
    const delReq = httpMock.expectOne(`${environment.apiUrl}/categories/1`);
    expect(delReq.request.method).toBe('DELETE');
    delReq.flush(null);
  });
});