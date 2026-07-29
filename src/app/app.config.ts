import { ApplicationConfig, provideZoneChangeDetection } from '@angular/core';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth/auth-interceptor';
import { routes } from './app.routes';

/**
 * Configuracion raiz de la aplicacion.
 * Aqui se registran el router y el HttpClient con el interceptor que adjunta
 * el token JWT a cada peticion que sale hacia el API.
 */
export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    provideHttpClient(withInterceptors([authInterceptor])),
  ],
};
