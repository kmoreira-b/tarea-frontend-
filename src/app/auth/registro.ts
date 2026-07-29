import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { AbstractControl, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NotificacionService } from '../notificacion/notificacion';
import { AuthService } from './auth';

/**
 * Pantalla de registro de usuarios.
 *
 * El backend siempre crea al usuario nuevo con rol USER.
 * La confirmacion de contrasena se valida aqui.
 */

@Component({
  selector: 'app-registro',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './registro.html',
  styleUrls: ['./sesion.css'],
})
export class Registro {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notificacion = inject(NotificacionService);
  private router = inject(Router);

  protected formulario = this.fb.nonNullable.group(
    {
      username: ['', [Validators.required, Validators.minLength(3)]],
      password: ['', [Validators.required, Validators.minLength(4)]],
      confirmacion: ['', Validators.required],
    },
    { validators: [Registro.contrasenasIguales] },
  );

  protected enviando = signal(false);

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { username, password } = this.formulario.getRawValue();
    this.enviando.set(true);

    this.authService
      .registrar({ username: username.trim(), password })
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (respuesta) => {
          this.authService.guardarSesion(respuesta);
          this.notificacion.exito(`Cuenta creada. Bienvenido, ${respuesta.username}.`);
          this.router.navigate(['/productos']);
        },
        error: (error: HttpErrorResponse) => {
          // 400 (campos vacios) y 409 (usuario repetido) traen el texto del motivo.
          const mensaje =
            typeof error.error === 'string' && error.error.trim() !== ''
              ? error.error
              : 'No se pudo completar el registro.';
          this.notificacion.error(mensaje);
        },
      });
  }

  /** Valida a nivel de grupo que la confirmacion coincida con la contrasena. */
  private static contrasenasIguales(grupo: AbstractControl) {
    const password = grupo.get('password')?.value;
    const confirmacion = grupo.get('confirmacion')?.value;
    return password === confirmacion ? null : { contrasenasDistintas: true };
  }
}
