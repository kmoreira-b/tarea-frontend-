/**
 * Producto tal como lo devuelve y lo recibe el API.
 * Corresponde a ProductoDTO en el backend: la categoria viaja como id, no
 * como objeto anidado.
 */
export interface Producto {
  id?: number;
  nombre: string;
  descripcion: string;
  precio: number;
  cantidadEnStock: number;
  categoriaId: number;
}
