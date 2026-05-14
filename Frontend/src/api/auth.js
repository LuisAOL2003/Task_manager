import client from "./client";

/**
 * Iniciar sesión con correo y contraseña.
 * @param {{ email: string, password: string }} data
 */
export function login(data) {
  return client.post("/auth/login", data);
}

/**
 * Registrar un nuevo usuario.
 * @param {{ name: string, email: string, password: string }} data
 */
export function registro(data) {
  return client.post("/auth/registro", data);
}
