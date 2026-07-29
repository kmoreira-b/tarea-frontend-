import { DecimalPipe } from '@angular/common';
import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { finalize, forkJoin } from 'rxjs';
import { AuthService } from '../auth/auth';
import { Categoria } from '../categoria/categoria';
import { CategoriaService } from '../categoria/categoria-service';
import { Confirmacion } from '../compartido/confirmacion';
import { NotificacionService } from '../notificacion/notificacion';
import { Producto } from './producto';
import { ProductoService } from './producto-service';

/**
 * Pagina de administracion de productos: lista todos los productos del API.
 * Tambien carga las categorias, para poder mostrar el nombre
 * de la categoria en vez del id que devuelve el DTO.
 */

@Component({
  selector: 'app-productos',
  imports: [RouterLink, DecimalPipe, Confirmacion],
  templateUrl: './productos.html',
  styleUrls: ['./productos.css'],
})
export class Productos {
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  private notificacion = inject(NotificacionService);
  private authService = inject(AuthService);

  /** Solo el SUPER-ADMIN-ROLE ve las acciones de escritura. */
  protected esSuperAdmin = this.authService.esSuperAdmin;

  protected productos = signal<Producto[]>([]);
  protected categorias = signal<Categoria[]>([]);
  protected cargando = signal(true);

  /** Producto que el usuario pidio eliminar; null si no hay dialogo abierto. */
  protected productoPorEliminar = signal<Producto | null>(null);

  /** Indice id  nombre de categoria, para no buscar en cada fila. */
  private nombresDeCategoria = computed(() => {
    const indice = new Map<number, string>();
    for (const categoria of this.categorias()) {
      if (categoria.id !== undefined) {
        indice.set(categoria.id, categoria.nombre);
      }
    }
    return indice;
  });

  constructor() {
    this.cargar();
  }

  /** Nombre de la categoria de un producto, o un guion si ya no existe. */
  protected nombreCategoria(producto: Producto): string {
    return this.nombresDeCategoria().get(producto.categoriaId) ?? '-';
  }

  protected pedirEliminar(producto: Producto): void {
    this.productoPorEliminar.set(producto);
  }

  protected cancelarEliminar(): void {
    this.productoPorEliminar.set(null);
  }

  protected confirmarEliminar(): void {
    const producto = this.productoPorEliminar();
    if (producto?.id === undefined) {
      return;
    }

    this.productoPorEliminar.set(null);
    this.productoService.borrar(producto.id).subscribe({
      next: () => {
        this.notificacion.exito(`Se elimino el producto "${producto.nombre}".`);
        this.cargar();
      },
      error: () => this.notificacion.error('No se pudo eliminar el producto.'),
    });
  }

  private cargar(): void {
    this.cargando.set(true);

    forkJoin({
      productos: this.productoService.listar(),
      categorias: this.categoriaService.listar(),
    })
      .pipe(finalize(() => this.cargando.set(false)))
      .subscribe({
        next: ({ productos, categorias }) => {
          this.productos.set(productos);
          this.categorias.set(categorias);
        },
        error: () => this.notificacion.error('No se pudieron cargar los productos.'),
      });
  }
}
