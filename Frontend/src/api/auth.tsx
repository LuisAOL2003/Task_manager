import client from "./client";

interface LoginData {
  email: string;
  password: string;
}

interface RegistroData {
  name: string;
  email: string;
  password: string;
}

/**
 * Iniciar sesión con correo y contraseña.
 */
export function login(data: LoginData) {
  return client.post("/auth/login", data);
}

/**
 * Registrar un nuevo usuario.
 */
export function registro(data: RegistroData) {
  return client.post("/auth/registro", data);
}