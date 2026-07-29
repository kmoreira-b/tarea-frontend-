import { Component, input, output } from '@angular/core';

/**
 * Dialogo de confirmacion para las acciones destructivas.
 * Lo usan las pantallas de productos y categorias antes de eliminar, para que
 * un clic accidental en "Eliminar" no borre el registro.
 */
@Component({
  selector: 'app-confirmacion',
  imports: [],
  templateUrl: './confirmacion.html',
  styleUrls: ['./confirmacion.css'],
})
export class Confirmacion {
  readonly titulo = input('Confirmar');
  readonly mensaje = input.required<string>();
  readonly textoConfirmar = input('Eliminar');

  readonly confirmar = output<void>();
  readonly cancelar = output<void>();
}
