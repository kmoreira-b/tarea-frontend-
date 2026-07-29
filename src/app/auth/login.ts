import { HttpErrorResponse } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';
import { NotificacionService } from '../notificacion/notificacion';
import { AuthService } from './auth';

/**
 * Pantalla de inicio de sesion.
 *
 * AuthGuard manda aqui cualquier ruta. Al autenticar guarda el token y el rol y entra a
 * la lista de productos.
 */
@Component({
  selector: 'app-login',
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./sesion.css'],
})
export class Login {
  private fb = inject(FormBuilder);
  private authService = inject(AuthService);
  private notificacion = inject(NotificacionService);
  private router = inject(Router);

  protected formulario = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  protected enviando = signal(false);

  protected enviar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    this.enviando.set(true);

    this.authService
      .iniciarSesion(this.formulario.getRawValue())
      .pipe(finalize(() => this.enviando.set(false)))
      .subscribe({
        next: (respuesta) => {
          this.authService.guardarSesion(respuesta);
          this.notificacion.exito(`Bienvenido, ${respuesta.username}.`);
          this.router.navigate(['/productos']);
        },
        error: (error: HttpErrorResponse) => {
          // El backend responde 401 con el texto del motivo.
          const mensaje =
            typeof error.error === 'string' && error.error.trim() !== ''
              ? error.error
              : 'No se pudo iniciar sesion.';
          this.notificacion.error(mensaje);
        },
      });
  }
}
