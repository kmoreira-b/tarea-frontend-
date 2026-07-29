import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { finalize } from 'rxjs';
import { CampoFormulario } from '../formulario/campo-formulario';
import { FormularioEntidad } from '../formulario/formulario-entidad';
import { NotificacionService } from '../notificacion/notificacion';
import { Categoria } from './categoria';
import { CategoriaService } from './categoria-service';

/**
 * Pantalla de registro y de actualizacion de una categoria.
 * Misma idea que ProductoForm
 */

@Component({
  selector: 'app-categoria-form',
  imports: [FormularioEntidad],
  templateUrl: './categoria-form.html',
})
export class CategoriaForm {
  /** Campos de la categoria que consume el formulario reutilizable. */
  private static readonly CAMPOS: CampoFormulario[] = [
    {
      nombre: 'nombre',
      etiqueta: 'Nombre',
      tipo: 'texto',
      requerido: true,
      placeholder: 'Ej. Perifericos',
    },
    {
      nombre: 'descripcion',
      etiqueta: 'Descripcion',
      tipo: 'area',
      requerido: true,
      placeholder: 'Detalle de la categoria',
    },
  ];

  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private categoriaService = inject(CategoriaService);
  private notificacion = inject(NotificacionService);

  /** Id de la categoria a editar; null cuando se esta registrando una nueva. */
  private readonly id: number | null;

  protected readonly esEdicion: boolean;
  protected readonly titulo: string;
  protected readonly campos = CategoriaForm.CAMPOS;

  protected valores = signal<Record<string, unknown> | null>(null);
  protected listo = signal(false);
  protected guardando = signal(false);

  constructor() {
    const parametro = this.route.snapshot.paramMap.get('id');
    this.id = parametro === null ? null : Number(parametro);
    this.esEdicion = this.id !== null;
    this.titulo = this.esEdicion ? 'Actualizar categoria' : 'Registrar categoria';

    this.cargar();
  }

  protected alGuardar(valores: Record<string, unknown>): void {
    const categoria: Categoria = {
      nombre: String(valores['nombre']).trim(),
      descripcion: String(valores['descripcion']).trim(),
    };

    this.guardando.set(true);

    const peticion =
      this.esEdicion && this.id !== null
        ? this.categoriaService.actualizar(this.id, categoria)
        : this.categoriaService.crear(categoria);

    peticion.pipe(finalize(() => this.guardando.set(false))).subscribe({
      next: () => {
        this.notificacion.exito(
          this.esEdicion ? 'Categoria actualizada.' : 'Categoria registrada.',
        );
        this.router.navigate(['/categorias']);
      },
      error: (error: HttpErrorResponse) => this.notificacion.error(this.mensajeDeError(error)),
    });
  }

  protected alCancelar(): void {
    this.router.navigate(['/categorias']);
  }

  private cargar(): void {
    // Registrar no necesita traer nada: el formulario sale vacio.
    if (!this.esEdicion || this.id === null) {
      this.listo.set(true);
      return;
    }

    this.categoriaService.buscar(this.id).subscribe({
      next: (categoria) => {
        this.valores.set({ nombre: categoria.nombre, descripcion: categoria.descripcion });
        this.listo.set(true);
      },
      error: () => {
        this.notificacion.error('No se pudo cargar la categoria.');
        this.router.navigate(['/categorias']);
      },
    });
  }

  private mensajeDeError(error: HttpErrorResponse): string {
    if (typeof error.error === 'string' && error.error.trim() !== '') {
      return error.error;
    }
    return 'No se pudo guardar la categoria.';
  }
}
