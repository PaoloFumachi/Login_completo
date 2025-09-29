// producto.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, catchError, map, forkJoin } from 'rxjs';
import { Product, Categoria, Proveedor } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }

  private handleError(error: any) {
    console.error('An error occurred:', error);
    return throwError(() => new Error('Something went wrong; please try again later.'));
  }

  getProductsWithDetails(): Observable<any[]> {
    return forkJoin({
      productos: this.http.get<Product[]>(`${this.apiUrl}/productos`),
      categorias: this.http.get<Categoria[]>(`${this.apiUrl}/categorias`),
      proveedores: this.http.get<Proveedor[]>(`${this.apiUrl}/proveedores`)
    }).pipe(
      map(({ productos, categorias, proveedores }) => {
        return productos.map(producto => ({
          ...producto,
          categoriaNombre: this.getNameById(categorias, producto.categoriaId),
          proveedorNombre: this.getNameById(proveedores, producto.proveedorId)
        }));
      }),
      catchError(this.handleError)
    );
  }

  private getNameById(items: any[], id: any): string {
    const item = items.find(i => i.id === id);
    return item ? item.nombre : 'N/A';
  }

  getProducts(): Observable<Product[]> {
    return this.http.get<Product[]>(`${this.apiUrl}/productos`).pipe(
      catchError(this.handleError)
    );
  }

  getProduct(id: number): Observable<Product> {
    return this.http.get<Product>(`${this.apiUrl}/productos/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  createProduct(product: Product): Observable<Product> {
    return this.http.post<Product>(`${this.apiUrl}/productos`, product).pipe(
      catchError(this.handleError)
    );
  }

  updateProduct(id: number, product: Product): Observable<Product> {
    return this.http.put<Product>(`${this.apiUrl}/productos/${id}`, product).pipe(
      catchError(this.handleError)
    );
  }

  deleteProduct(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/productos/${id}`).pipe(
      catchError(this.handleError)
    );
  }

  // Métodos compatibles
  getPeople(): Observable<Product[]> {
    return this.getProducts();
  }

  getPeopleWithLocation(): Observable<any[]> {
    return this.getProductsWithDetails();
  }
}