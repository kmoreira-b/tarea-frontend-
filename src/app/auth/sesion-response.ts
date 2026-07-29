/**
 * Respuesta del backend al iniciar sesion o registrarse.
 * Corresponde a LoginResponse en el API.
 */
export interface SesionResponse {
  token: string;
  username: string;
  rol: string;
}

/** Datos del usuario en sesion que el frontend guarda localmente. */
export interface UsuarioEnSesion {
  username: string;
  rol: string;
}
