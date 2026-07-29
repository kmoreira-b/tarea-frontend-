import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from './auth/auth';
import { NotificacionService } from './notificacion/notificacion';
import { Toast } from './notificacion/toast';

/**
 * Shell de la aplicacion: barra de navegacion, salida del router y toast.
 *
 */

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive, Toast],
  templateUrl: './app.html',
  styleUrls: ['./app.css'],
})
export class App {
  private authService = inject(AuthService);
  private notificacion = inject(NotificacionService);
  private router = inject(Router);

  protected usuario = this.authService.usuario;
  protected autenticado = this.authService.autenticado;
  protected esSuperAdmin = this.authService.esSuperAdmin;

  protected cerrarSesion(): void {
    this.authService.cerrarSesion();
    this.notificacion.info('Sesion cerrada.');
    this.router.navigate(['/login']);
  }
}
