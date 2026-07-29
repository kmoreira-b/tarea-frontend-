import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { NotificacionService } from '../notificacion/notificacion';
import { AuthService } from './auth';

/**
 * Guard de rutas parametrizado por rol.
 *
 * Se le pasan los roles que pueden entrar y devuelve el CanActivateFn que el router va a ejecutar.
 * Esta es solo la primer verificacion; el backend vuelve a validar el rol en cada
 * peticion.
 */

export const roleGuard = (rolesPermitidos: string[]): CanActivateFn => {
  return () => {
    const authService = inject(AuthService);
    const notificacion = inject(NotificacionService);
    const router = inject(Router);

    if (!authService.autenticado()) {
      router.navigate(['/login']);
      return false;
    }

    if (authService.tieneAlgunRol(rolesPermitidos)) {
      return true;
    }

    notificacion.error('No tenes permisos para entrar a esa pantalla.');
    router.navigate(['/productos']);
    return false;
  };
};
