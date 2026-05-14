import client from "./client";

interface UserFilters {
  page?: number;
  limit?: number;
  sort?: string;
  order?: string;
  activo?: boolean | string;
}

interface CreateUserData {
  name: string;
  email: string;
  password: string;
  rol_id?: number;
}

interface UpdateUserData {
  activo?: boolean;
  rol_id?: number;
}

/**
 * Obtener usuarios con filtros opcionales.
 */
export function fetchUsers(params: UserFilters = {}) {
  const filtros = Object.fromEntries(
    Object.entries(params).filter(
      ([, value]) => value !== "" && value !== undefined
    )
  );

  return client.get("/users", { params: filtros });
}

/**
 * Crear usuario.
 */
export function createUser(data: CreateUserData) {
  return client.post("/users", data);
}

/**
 * Actualizar estado o rol de usuario.
 */
export function updateUser(id: number, data: UpdateUserData) {
  return client.patch(`/users/${id}`, data);
}