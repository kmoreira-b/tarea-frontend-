import { Injectable, signal } from '@angular/core';

export type TipoNotificacion = 'exito' | 'error' | 'info';

export interface Notificacion {
  mensaje: string;
  tipo: TipoNotificacion;
}

/**
 * Avisos flotantes de la aplicacion. Guarda la notificacion activa en un
 * signal que lee <app-toast> en el shell, y la borra a los 4 segundos.
 */

@Injectable({ providedIn: 'root' })
export class NotificacionService {
  private static readonly DURACION_MS = 4000;

  private notificacionActual = signal<Notificacion | null>(null);

  /** Notificacion visible en este momento (solo lectura). */
  readonly actual = this.notificacionActual.asReadonly();

  private temporizador: ReturnType<typeof setTimeout> | null = null;

  exito(mensaje: string): void {
    this.mostrar(mensaje, 'exito');
  }

  error(mensaje: string): void {
    this.mostrar(mensaje, 'error');
  }

  info(mensaje: string): void {
    this.mostrar(mensaje, 'info');
  }

  /** Cierra la notificacion visible (boton x del toast). */
  cerrar(): void {
    if (this.temporizador !== null) {
      clearTimeout(this.temporizador);
      this.temporizador = null;
    }
    this.notificacionActual.set(null);
  }

  private mostrar(mensaje: string, tipo: TipoNotificacion): void {
    this.cerrar();
    this.notificacionActual.set({ mensaje, tipo });
    this.temporizador = setTimeout(() => this.cerrar(), NotificacionService.DURACION_MS);
  }
}
