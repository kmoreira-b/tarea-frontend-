/**
 * Usuario registrado en el sistema, tal como lo devuelve
 * GET /api/usuario/ (solo visible para SUPER-ADMIN-ROLE).
 * Corresponde a UsuarioDTO: nunca incluye el password.
 */
export interface Usuario {
  id: number;
  username: string;
  rol: string;
}
