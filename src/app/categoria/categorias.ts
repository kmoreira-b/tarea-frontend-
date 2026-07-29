import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { AuthService } from '../auth/auth';
import { Confirmacion } from '../compartido/confirmacion';
import { NotificacionService } from '../notificacion/notificacion';
import { Categoria } from './categoria';
import { CategoriaService } from './categoria-service';

/**
 * Pagina de administracion de categorias.
 *
 * Igual que la de productos: la consulta esta abierta a cualquier usuario
 * autenticado y las acciones de escritura solo estan disponibles para el
 * SUPER-ADMIN-ROLE.
 */

@Component({
  selector: 'app-categorias',
  imports: [RouterLink, Confirmacion],
  templateUrl: './categorias.html',
  styleUrls: ['./categorias.css'],
})
export class Categorias {
  private categoriaService = inject(CategoriaService);
  private notificacion = inject(NotificacionService);
  private authService = inject(AuthService);

  /** Solo el SUPER-ADMIN-ROLE ve las acciones de escritura. */
  protected esSuperAdmin = this.authService.esSuperAdmin;

  protected categorias = signal<Categoria[]>([]);
  protected cargando = signal(true);

  /** Categoria que el usuario pidio eliminar; null si no hay dialogo abierto. */
  protected categoriaPorEliminar = signal<Categoria | null>(null);

  constructor() {
    this.cargar();
  }

  protected pedirEliminar(categoria: Categoria): void {
    this.categoriaPorEliminar.set(categoria);
  }

  protected cancelarEliminar(): void {
    this.categoriaPorEliminar.set(null);
  }

  protected confirmarEliminar(): void {
    const categoria = this.categoriaPorEliminar();
    if (categoria?.id === undefined) {
      return;
    }

    this.categoriaPorEliminar.set(null);
    this.categoriaService.borrar(categoria.id).subscribe({
      next: () => {
        this.notificacion.exito(`Se elimino la categoria "${categoria.nombre}".`);
        this.cargar();
      },
      // Falla, por ejemplo, si todavia tiene productos asociados.
      error: () =>
        this.notificacion.error(
          'No se pudo eliminar la categoria. Revisa que no tenga productos asociados.',
        ),
    });
  }

  private cargar(): void {
    this.cargando.set(true);

    this.categoriaService
      .listar()
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: (categorias) => this.categorias.set(categorias),
        error: () => this.notificacion.error('No se pudieron cargar las categorias.'),
      });
  }
}
