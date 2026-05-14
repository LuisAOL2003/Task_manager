import client from "./client";

/**
 * @param {Object} params - { page?, limit?, sort?, order?, activo? }
 */
export function fetchUsers(params = {}) {
  const filtros = Object.fromEntries(
    Object.entries(params).filter(([, v]) => v !== "" && v !== undefined)
  );
  return client.get("/users", { params: filtros });
}

export function createUser(data) {
  return client.post("/users", data);
}

/**
 * Actualizar estado (activo/inactivo) o rol de un usuario.
 * @param {number} id
 * @param {{ activo?: boolean, rol_id?: number }} data
 */
export function updateUser(id, data) {
  return client.patch(`/users/${id}`, data);
}
