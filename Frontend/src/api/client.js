import axios from "axios";

const client = axios.create({
  baseURL: "/api",
  headers: { "Content-Type": "application/json" },
  timeout: 10000,
});

// Interceptor: agrega el token JWT a cada solicitud automáticamente
client.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Interceptor: maneja errores de autenticación globalmente
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      // Token expirado o inválido: limpiar sesión y recargar
      localStorage.removeItem("token");
      localStorage.removeItem("usuario");
      window.location.href = "/";
    }
    return Promise.reject(error);
  }
);

/**
 * Normaliza cualquier error de Axios en un mensaje de texto simple.
 */
export function extractErrorMessage(error) {
  if (error?.response?.data?.error) return error.response.data.error;
  if (error?.message) return error.message;
  return "Ocurrió un error inesperado.";
}

export default client;
