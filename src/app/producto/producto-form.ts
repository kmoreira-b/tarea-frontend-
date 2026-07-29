import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize, forkJoin, of } from 'rxjs';
import { Categoria } from '../categoria/categoria';
import { CategoriaService } from '../categoria/categoria-service';
import { CampoFormulario } from '../formulario/campo-formulario';
import { FormularioEntidad } from '../formulario/formulario-entidad';
import { NotificacionService } from '../notificacion/notificacion';
import { Producto } from './producto';
import { ProductoService } from './producto-service';

/**
 * Pantalla de registro y de actualizacion de un producto.
 *
 * Es una sola pantalla para las dos operaciones: si la ruta trae un :id se
 * carga el producto y el formulario sale precargado (actualizar); si no, sale
 * vacio (registrar). El formulario en si lo pinta <app-formulario-entidad>,
 * el mismo componente que usa la pantalla de categorias.
 *
 * Tambien carga las categorias para llenar el select, porque el DTO del
 * backend pide categoriaId y rechaza el producto si la categoria no existe.
 */

@Component({
  selector: 'app-producto-form',
  imports: [FormularioEntidad],
  templateUrl: './producto-form.html',
})
export class ProductoForm {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private productoService = inject(ProductoService);
  private categoriaService = inject(CategoriaService);
  private notificacion = inject(NotificacionService);

  /** Id del producto a editar; null cuando se esta registrando uno nuevo. */
  private readonly id: number | null;

  protected readonly esEdicion: boolean;
  protected readonly titulo: string;

  protected campos = signal<CampoFormulario[]>([]);
  protected valores = signal<Record<string, unknown> | null>(null);

  /** El formulario se pinta hasta tener campos y valores, para no rearmarlo. */
  protected listo = signal(false);
  protected guardando = signal(false);

  constructor() {
    const parametro = this.route.snapshot.paramMap.get('id');
    this.id = parametro === null ? null : Number(parametro);
    this.esEdicion = this.id !== null;
    this.titulo = this.esEdicion ? 'Actualizar producto' : 'Registrar producto';

    this.cargar();
  }

  protected alGuardar(valores: Record<string, unknown>): void {
    const producto: Producto = {
      nombre: String(valores['nombre']).trim(),
      descripcion: String(valores['descripcion']).trim(),
      precio: Number(valores['precio']),
      cantidadEnStock: Number(valores['cantidadEnStock']),
      categoriaId: Number(valores['categoriaId']),
    };

    this.guardando.set(true);

    const peticion =
      this.esEdicion && this.id !== null
        ? this.productoService.actualizar(this.id, producto)
        : this.productoService.crear(producto);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.notificacion.exito(
          this.esEdicion ? 'Producto actualizado.' : 'Producto registrado.',
        );
        this.router.navigate(['/productos']);
      },
      error: (error: HttpErrorResponse) => this.notificacion.error(this.mensajeDeError(error)),
    });
  }

  protected alCancelar(): void {
    this.router.navigate(['/productos']);
  }

  private cargar(): void {
    forkJoin({
      categorias: this.categoriaService.listar(),
      producto: this.esEdicion && this.id !== null ? this.productoService.buscar(this.id) : of(null),
    }).subscribe({
      next: ({ categorias, producto }) => {
        // Sin categorias el backend rechazaria cualquier producto, asi que se
        // manda al usuario a crear una primero.
        if (categorias.length === 0) {
          this.notificacion.info('Primero registra al menos una categoria.');
          this.router.navigate(['/categorias']);
          return;
        }

        this.campos.set(this.construirCampos(categorias));
        this.valores.set(
          producto === null
            ? null
            : {
                nombre: producto.nombre,
                descripcion: producto.descripcion,
                precio: producto.precio,
                cantidadEnStock: producto.cantidadEnStock,
                categoriaId: producto.categoriaId,
              },
        );
        this.listo.set(true);
      },
      error: () => {
        this.notificacion.error('No se pudo cargar el formulario.');
        this.router.navigate(['/productos']);
      },
    });
  }

  /** Descripcion de los campos del producto que consume el formulario. */
  private construirCampos(categorias: Categoria[]): CampoFormulario[] {
    return [
      {
        nombre: 'nombre',
        etiqueta: 'Nombre',
        tipo: 'texto',
        requerido: true,
        placeholder: 'Ej. Teclado mecanico',
      },
      {
        nombre: 'descripcion',
        etiqueta: 'Descripcion',
        tipo: 'area',
        requerido: true,
        placeholder: 'Detalle del producto',
      },
      { nombre: 'precio', etiqueta: 'Precio', tipo: 'decimal', requerido: true, min: 0 },
      {
        nombre: 'cantidadEnStock',
        etiqueta: 'Cantidad en stock',
        tipo: 'entero',
        requerido: true,
        min: 0,
      },
      {
        nombre: 'categoriaId',
        etiqueta: 'Categoria',
        tipo: 'select',
        requerido: true,
        opciones: categorias
          .filter((categoria) => categoria.id !== undefined)
          .map((categoria) => ({ valor: categoria.id as number, etiqueta: categoria.nombre })),
      },
    ];
  }

  /** El backend responde texto plano al rechazar un producto; se muestra tal cual. */
  private mensajeDeError(error: HttpErrorResponse): string {
    if (typeof error.error === 'string' && error.error.trim() !== '') {
      return error.error;
    }
    return 'No se pudo guardar el producto.';
  }
}
