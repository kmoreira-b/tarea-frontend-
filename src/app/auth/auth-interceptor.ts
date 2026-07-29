import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { EMPTY, catchError, throwError } from 'rxjs';
import { API_BASE_URL } from '../constants';
import { NotificacionService } from '../notificacion/notificacion';
import { AuthService } from './auth';

/**
 * Interceptor de autenticacion. Hace dos cosas:
 *
 * 1. Adjunta el token JWT (`Authorization: Bearer`) a las peticiones que van
 *    al backend.
 * 2. Traduce los errores de seguridad del backend: un 401 (token ausente,
 *    invalido o vencido) cierra la sesion y devuelve al login; un 403 (rol
 *    insuficiente, p. ej. un USER intentando borrar) avisa que no tiene
 *    permisos.
 *
 * Los endpoints de /auth/ se excluyen del manejo del 401 para que la pantalla
 * de login muestre su propio mensaje de credenciales incorrectas.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const notificacion = inject(NotificacionService);
  const router = inject(Router);

  const token = authService.obtenerToken();
  if (token && req.url.startsWith(API_BASE_URL)) {
    req = req.clone({ setHeaders: { Authorization: `Bearer ${token}` } });
  }

  const esEndpointAuth = req.url.includes('/auth/');

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401 && !esEndpointAuth) {
        authService.cerrarSesion();
        if (!router.url.startsWith('/login')) {
          notificacion.info('Tu sesion expiro. Por favor inicia de nuevo.');
          router.navigateByUrl('/login');
        }
        // Sesion ya gestionada: no propagamos el error para no mostrar ademas
        // un toast de error en la pantalla que hizo la peticion.
        return EMPTY;
      }

      if (error.status === 403) {
        notificacion.error('No tenes permisos para realizar esta accion.');
        return EMPTY;
      }

      return throwError(() => error);
    }),
  );
};
