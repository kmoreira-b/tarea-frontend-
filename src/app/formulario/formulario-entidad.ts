import { Component, computed, inject, input, output } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  FormGroup,
  ReactiveFormsModule,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { CampoFormulario } from './campo-formulario';

/**
 * Formulario reutilizable de la aplicacion.
 *
 * (registrar producto, actualizar producto,
 * registrar categoria, actualizar categoria) usan este mismo componente.
 *
 * - Si `valores` viene en null, el formulario sale vacio -> es un registro.
 * - Si `valores` trae el registro cargado del API, sale precargado -> es una
 *   actualizacion.
 */

@Component({
  selector: 'app-formulario-entidad',
  imports: [ReactiveFormsModule],
  templateUrl: './formulario-entidad.html',
  styleUrls: ['./formulario-entidad.css'],
})
export class FormularioEntidad {
  /** Titulo que se muestra arriba del formulario. */
  readonly titulo = input.required<string>();

  /** Campos que se van a pintar, en orden. */
  readonly campos = input.required<CampoFormulario[]>();

  /** Valores iniciales; null para un registro nuevo. */
  readonly valores = input<Record<string, unknown> | null>(null);

  /** Deshabilita el boton mientras la peticion esta en curso. */
  readonly guardando = input(false);

  /** Texto del boton de confirmar ("Registrar" o "Actualizar"). */
  readonly textoBoton = input('Guardar');

  /** Emite los valores del formulario cuando pasa la validacion. */
  readonly guardar = output<Record<string, unknown>>();

  /** Emite cuando el usuario cancela. */
  readonly cancelar = output<void>();

  private fb = inject(FormBuilder);

  /**
   * FormGroup derivado de los campos y los valores iniciales.
   */
  
  protected formulario = computed<FormGroup>(() => {
    const iniciales = this.valores();
    const controles: Record<string, unknown> = {};

    for (const campo of this.campos()) {
      const valorInicial = iniciales?.[campo.nombre] ?? (campo.tipo === 'select' ? null : '');
      controles[campo.nombre] = [valorInicial, this.validadoresDe(campo)];
    }

    return this.fb.group(controles);
  });

  /** Control de un campo, para consultar su estado en la plantilla. */
  protected control(nombre: string): AbstractControl | null {
    return this.formulario().get(nombre);
  }

  /** true si el campo ya fue tocado y no es valido. */
  protected tieneError(nombre: string): boolean {
    const control = this.control(nombre);
    return control !== null && control.invalid && (control.touched || control.dirty);
  }

  /** Mensaje de error del campo, segun el validador que fallo. */
  protected mensajeError(campo: CampoFormulario): string {
    const control = this.control(campo.nombre);
    if (control === null) {
      return '';
    }
    if (control.hasError('required')) {
      return `${campo.etiqueta} es obligatorio.`;
    }
    if (control.hasError('min')) {
      return `${campo.etiqueta} no puede ser menor que ${campo.min}.`;
    }
    return `${campo.etiqueta} no es valido.`;
  }

  /** Tipo del <input> segun el tipo de campo. */
  protected tipoInput(campo: CampoFormulario): string {
    return campo.tipo === 'entero' || campo.tipo === 'decimal' ? 'number' : 'text';
  }

  /** Salto de los campos numericos: entero de 1 en 1, decimal de 0.01. */
  protected pasoInput(campo: CampoFormulario): string | null {
    if (campo.tipo === 'entero') {
      return '1';
    }
    return campo.tipo === 'decimal' ? '0.01' : null;
  }

  protected alEnviar(): void {
    const formulario = this.formulario();

    if (formulario.invalid) {
      // Marca todo como tocado para que se vean los mensajes de los campos
      // que el usuario nunca abrio.
      formulario.markAllAsTouched();
      return;
    }

    this.guardar.emit(formulario.getRawValue() as Record<string, unknown>);
  }

  private validadoresDe(campo: CampoFormulario): ValidatorFn[] {
    const validadores: ValidatorFn[] = [];

    if (campo.requerido) {
      validadores.push(Validators.required);
    }
    if (campo.min !== undefined) {
      validadores.push(Validators.min(campo.min));
    }

    return validadores;
  }
}
