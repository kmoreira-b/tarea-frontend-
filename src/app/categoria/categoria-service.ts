import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../constants';
import { Categoria } from './categoria';

/**
 * Acceso HTTP al CRUD de categorias del backend (/api/categoria).*/

@Injectable({ providedIn: 'root' })
export class CategoriaService {
  private baseUrl = `${API_BASE_URL}/categoria`;
  private http = inject(HttpClient);

  /** Todas las categorias. Permitido a cualquier usuario autenticado. */
  listar(): Observable<Categoria[]> {
    return this.http.get<Categoria[]>(`${this.baseUrl}/`);
  }

  /** Una categoria por id, para precargar el formulario de actualizacion. */
  buscar(id: number): Observable<Categoria> {
    return this.http.get<Categoria>(`${this.baseUrl}/${id}`);
  }

  /** Registra una categoria nueva. Solo SUPER-ADMIN-ROLE. */
  crear(categoria: Categoria): Observable<Categoria> {
    return this.http.post<Categoria>(`${this.baseUrl}/`, categoria);
  }

  /** Actualiza una categoria existente. Solo SUPER-ADMIN-ROLE. */
  actualizar(id: number, categoria: Categoria): Observable<Categoria> {
    return this.http.put<Categoria>(`${this.baseUrl}/${id}`, categoria);
  }

  /** Elimina una categoria. Solo SUPER-ADMIN-ROLE. */
  borrar(id: number): Observable<string> {
    return this.http.delete(`${this.baseUrl}/${id}`, { responseType: 'text' });
  }
}
