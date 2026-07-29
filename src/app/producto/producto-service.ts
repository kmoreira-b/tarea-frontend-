import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../constants';
import { Producto } from './producto';

/**
 * Acceso HTTP al CRUD de productos del backend (/api/producto).
 * Quien puede llamar a que lo decide el backend por medio del rol; aqui
 * solo hago  las peticiones y el interceptor traduce el 403.
 */

@Injectable({ providedIn: 'root' })
export class ProductoService {
  private baseUrl = `${API_BASE_URL}/producto`;
  private http = inject(HttpClient);

  /** Todos los productos. Permitido a cualquier usuario autenticado. */
  listar(): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.baseUrl}/`);
  }

  /** Un producto por id, para precargar el formulario de actualizacion. */
  buscar(id: number): Observable<Producto> {
    return this.http.get<Producto>(`${this.baseUrl}/${id}`);
  }

  /** Registra un producto nuevo. Solo SUPER-ADMIN-ROLE. */
  crear(producto: Producto): Observable<Producto> {
    return this.http.post<Producto>(`${this.baseUrl}/`, producto);
  }

  /** Actualiza un producto existente. Solo SUPER-ADMIN-ROLE. */
  actualizar(id: number, producto: Producto): Observable<Producto> {
    return this.http.put<Producto>(`${this.baseUrl}/${id}`, producto);
  }

  /** Elimina un producto. Solo SUPER-ADMIN-ROLE. */
  borrar(id: number): Observable<string> {
    return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' });
  }
}
