import { computed, inject, Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { API_BASE_URL, ROL_SUPER_ADMIN } from '../constants';
import { LoginRequest } from './login-request';
import { RegistroRequest } from './registro-request';
import { SesionResponse, UsuarioEnSesion } from './sesion-response';

/**
 * Servicio de autenticacion. Se encarga de:
 *  - llamar a /api/auth/login y /api/auth/registro,
 *  - Guardar el token JWT en localStorage para que la sesion sobreviva a un
 *    refresco de pagina,
 *  - exponer el usuario y el rol como signals, para que el menu y las tablas
 *    se repinten solos al entrar o salir de la sesion 
 *
 * Todas las llamadas HTTP salen de servicios como este usando HttpClient
 *
 */

@Injectable({ providedIn: 'root' })
export class AuthService {
  private static readonly TOKEN_KEY = 'tarea_token'; // Define el nombre del campo en localstorage donde se guarda el token JWT.

  private baseUrl = `${API_BASE_URL}/auth`;
  private http = inject(HttpClient);

  /** Usuario en sesion; null si nadie ha iniciado sesion. */
  private usuarioEnSesion = signal<UsuarioEnSesion | null>(this.leerSesionGuardada());

  /** Usuario en sesion (solo lectura). */
  readonly usuario = this.usuarioEnSesion.asReadonly();

  /** true si hay una sesion iniciada. */
  readonly autenticado = computed(() => this.usuarioEnSesion() !== null);

  /** true solo para el rol SUPER-ADMIN-ROLE. */
  readonly esSuperAdmin = computed(() => this.usuarioEnSesion()?.rol === ROL_SUPER_ADMIN);

  /** Inicia sesion contra el backend. */
  iniciarSesion(request: LoginRequest): Observable<SesionResponse> {
    return this.http.post<SesionResponse>(`${this.baseUrl}/login`, request); // Observabnle
  }

  /** Registra un usuario nuevo; el backend siempre le asigna el rol USER. */
  registrar(request: RegistroRequest): Observable<SesionResponse> {
    return this.http.post<SesionResponse>(`${this.baseUrl}/registro`, request);
  }

  /** Guarda el token devuelto por login o registro y abre la sesion. */
  guardarSesion(respuesta: SesionResponse): void {
    localStorage.setItem(AuthService.TOKEN_KEY, respuesta.token);
    // El usuario sale del token, no de respuesta.username / respuesta.rol, para
    // que haya una sola fuente de verdad.
    this.usuarioEnSesion.set(this.leerUsuarioDelToken(respuesta.token));
  }

  /** Token JWT de la sesion actual, o null si no hay sesion. */
  obtenerToken(): string | null {
    return localStorage.getItem(AuthService.TOKEN_KEY);
  }

  /** Cierra la sesion y limpia el almacenamiento local. */
  cerrarSesion(): void {
    localStorage.removeItem(AuthService.TOKEN_KEY);
    this.usuarioEnSesion.set(null);
  }

  /** true si el usuario en sesion tiene alguno de los roles indicados. */
  tieneAlgunRol(roles: string[]): boolean {
    const rol = this.usuarioEnSesion()?.rol;
    return rol !== undefined && roles.includes(rol);
  }

  /** Sesion guardada al arrancar la aplicacion (o al refrescar la pagina). */
  private leerSesionGuardada(): UsuarioEnSesion | null {
    const token = localStorage.getItem(AuthService.TOKEN_KEY);
    if (token === null) {
      return null;
    }

    const usuario = this.leerUsuarioDelToken(token);
    if (usuario === null) {
      // Token vencido o ilegible: no sirve para nada, se descarta.
      localStorage.removeItem(AuthService.TOKEN_KEY);
    }
    return usuario;
  }

  /**
   * Saca el usuario y el rol de la carga del JWT.
   * Devuelve null si el token esta vencido o no se puede leer.
   */
  private leerUsuarioDelToken(token: string): UsuarioEnSesion | null {
    try {
      const carga = JSON.parse(this.decodificarCarga(token)) as {
        sub?: string;
        rol?: string;
        exp?: number;
      };

      if (carga.sub === undefined || carga.rol === undefined) {
        return null;
      }

      // exp viene en segundos; Date.now() en milisegundos.
      if (carga.exp !== undefined && carga.exp * 1000 <= Date.now()) {
        return null;
      }

      return { username: carga.sub, rol: carga.rol };
    } catch {
      return null;
    }
  }

  /** Decodifica la parte del medio del token (base64url) a texto JSON. */
  private decodificarCarga(token: string): string {
    const partes = token.split('.');
    if (partes.length !== 3) {
      throw new Error('El token no tiene el formato de un JWT');
    }

    // base64url usa - y _ donde base64 usa + y /, y se omite el relleno final.
    const base64 = partes[1].replace(/-/g, '+').replace(/_/g, '/');
    const relleno = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), '=');

    // atob devuelve un byte por caracter; hay que rearmar el UTF-8 para que un
    // username con tildes o ñ no se rompa.
    const bytes = atob(relleno);
    const porcentajes = Array.from(bytes)
      .map((caracter) => '%' + caracter.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('');

    return decodeURIComponent(porcentajes);
  }
}
