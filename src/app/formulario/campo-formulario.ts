/** Tipos de campo que sabe pintar <app-formulario-entidad>. */
export type TipoCampo = 'texto' | 'area' | 'entero' | 'decimal' | 'select';

/** Una opcion de un campo tipo select (por ejemplo, una categoria). */
export interface OpcionCampo {
  valor: number | string;
  etiqueta: string;
}

/**
 * Descripcion de un campo del formulario.
 *
 * Es lo que hace reutilizable al componente de formulario. En vez de tener un
 * formulario por entidad, cada pantalla describe sus campos con esta interfaz
 * y <app-formulario-entidad> construye el FormGroup y el HTML a partir de la
 * descripcion. Asi el mismo componente sirve para registrar y para actualizar,
 * tanto productos como categorias.
 */
export interface CampoFormulario {
  /** Nombre del control; debe coincidir con la propiedad del DTO. */
  nombre: string;
  etiqueta: string;
  tipo: TipoCampo;
  requerido?: boolean;
  /** Valor minimo permitido en campos numericos. */
  min?: number;
  /** Opciones del select; solo aplica cuando tipo es 'select'. */
  opciones?: OpcionCampo[];
  placeholder?: string;
}
