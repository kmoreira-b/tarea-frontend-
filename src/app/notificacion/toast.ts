import { Component, inject } from '@angular/core';
import { NotificacionService } from './notificacion';

/** Muestra la notificacion activa. Se coloca una sola vez en el shell. */
@Component({
  selector: 'app-toast',
  imports: [],
  templateUrl: './toast.html',
  styleUrls: ['./toast.css'],
})
export class Toast {
  private notificacionService = inject(NotificacionService);

  protected notificacion = this.notificacionService.actual;

  protected cerrar(): void {
    this.notificacionService.cerrar();
  }
}
