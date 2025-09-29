// categoria.service.ts
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError, catchError,map} from 'rxjs';
import { Categoria } from '../models/producto.model';

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private apiUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) { }

  private handleError(error: any) {
    console.error('An error occurred:', error);
    return throwError(() => new Error('Something went wrong; please try again later.'));
  }

  getCategorias(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.apiUrl}/categorias`).pipe(
      catchError(this.handleError)
    );
  }

  getCategoriasPrincipales(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.apiUrl}/categorias`).pipe(
      map(categoria => categoria.filter(c => c.tipo === 'categoria')),
      catchError(this.handleError)
    );
  }

  getSubcategoriasByCategoria(categoriaId: string): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.apiUrl}/categorias`).pipe(
      map(categoria => categoria.filter(c => c.categoriaPadreId === categoriaId)),
      catchError(this.handleError)
    );
  }
}