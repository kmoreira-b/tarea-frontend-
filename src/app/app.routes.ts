import { Routes } from '@angular/router';
import { Login } from './auth/login';
import { Registro } from './auth/registro';
import { roleGuard } from './auth/role.guard';
import { CategoriaForm } from './categoria/categoria-form';
import { Categorias } from './categoria/categorias';
import { ROL_SUPER_ADMIN, ROL_USER } from './constants';
import { ProductoForm } from './producto/producto-form';
import { Productos } from './producto/productos';
import { Usuarios } from './usuario/usuarios';

/**
 * Rutas de la aplicacion y su proteccion.
 *
 * Toda ruta protegida usa el mismo guard, roleGuard, declarando los roles que
 * pueden entrar:
 *
 *  - login y registro son las unicas rutas publicas,
 *  - consultar productos y categorias pide sesion sin importar el rol, asi que
 *    se listan los dos roles,
 *  - registrar y actualizar productos y categorias, y la pantalla de usuarios,
 *    piden SUPER-ADMIN-ROLE.
 */

export const routes: Routes = [
  { path: 'login', component: Login },
  { path: 'registro', component: Registro },

  // Productos: consulta abierta a cualquier sesion, escritura solo admin.
  {
    path: 'productos',
    component: Productos,
    canActivate: [roleGuard([ROL_USER, ROL_SUPER_ADMIN])],
  },
  {
    path: 'productos/nuevo',
    component: ProductoForm,
    canActivate: [roleGuard([ROL_SUPER_ADMIN])],
  },
  {
    path: 'productos/:id/editar',
    component: ProductoForm,
    canActivate: [roleGuard([ROL_SUPER_ADMIN])],
  },

  // Categorias: mismas reglas que productos.
  {
    path: 'categorias',
    component: Categorias,
    canActivate: [roleGuard([ROL_USER, ROL_SUPER_ADMIN])],
  },
  {
    path: 'categorias/nueva',
    component: CategoriaForm,
    canActivate: [roleGuard([ROL_SUPER_ADMIN])],
  },
  {
    path: 'categorias/:id/editar',
    component: CategoriaForm,
    canActivate: [roleGuard([ROL_SUPER_ADMIN])],
  },

  // Usuarios: exclusiva del SUPER-ADMIN-ROLE.
  {
    path: 'usuarios',
    component: Usuarios,
    canActivate: [roleGuard([ROL_SUPER_ADMIN])],
  },

  { path: '', pathMatch: 'full', redirectTo: 'productos' },
  { path: '**', redirectTo: 'productos' },
];
