import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL } from '../constants';
import { Usuario } from './usuario';

/**
 * Consulta de los usuarios registrados (/api/usuario).
 * El backend restringe todo este recurso a SUPER-ADMIN-ROLE; en el frontend
 * la pantalla ademas se protege con roleGuard y se oculta del menu.
 */
@Injectable({ providedIn: 'root' })
export class UsuarioService {
  private baseUrl = `${API_BASE_URL}/usuario`;
  private http = inject(HttpClient);

  /** Usuarios registrados en el sistema. Solo SUPER-ADMIN-ROLE. */
  listar(): Observable<Usuario[]> {
    return this.http.get<Usuario[]>(`${this.baseUrl}/`);
  }
}
