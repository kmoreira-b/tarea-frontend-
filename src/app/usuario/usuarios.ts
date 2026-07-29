import { Component, inject, signal } from '@angular/core';
import { finalize } from 'rxjs';
import { ROL_SUPER_ADMIN } from '../constants';
import { NotificacionService } from '../notificacion/notificacion';
import { Usuario } from './usuario';
import { UsuarioService } from './usuario-service';

/**
 * Pagina con los usuarios registrados en el sistema.
 *
 * Es la pantalla mas restringida, solo el SUPER-ADMIN-ROLE puede entrar.
 * El acceso esta cerrado por los dos lados:
 *  - por menu, porque el enlace solo se pinta si el rol es SUPER-ADMIN-ROLE,
 *  - por URL, porque la ruta lleva roleGuard([ROL_SUPER_ADMIN]).
 * Y, de fondo, el backend tambien exige el rol en /api/usuario.
 */

@Component({
  selector: 'app-usuarios',
  imports: [],
  templateUrl: './usuarios.html',
  styleUrls: ['./usuarios.css'],
})
export class Usuarios {
  private usuarioService = inject(UsuarioService);
  private notificacion = inject(NotificacionService);

  protected usuarios = signal<Usuario[]>([]);
  protected cargando = signal(true);

  constructor() {
    this.cargar();
  }

  /** true si el usuario de la fila es administrador, para pintar la etiqueta. */
  protected esAdmin(usuario: Usuario): boolean {
    return usuario.rol === ROL_SUPER_ADMIN;
  }

  private cargar(): void {
    this.cargando.set(true);

    this.usuarioService
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (usuarios) => this.usuarios.set(usuarios),
        error: () => this.notificacion.error('No se pudieron cargar los usuarios.'),
      });
  }
}
