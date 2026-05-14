import client from "./client";

/**
 * @param {Object} filters - { status?, priority?, user_id?, page?, limit?, sort?, order? }
 */
export function fetchTasks(filters = {}) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== "" && v !== undefined)
  );
  return client.get("/tasks", { params });
}

export function fetchTask(id) {
  return client.get(`/tasks/${id}`);
}

export function createTask(data) {
  return client.post("/tasks", data);
}

export function patchTask(id, updates) {
  return client.patch(`/tasks/${id}`, updates);
}

export function deleteTask(id) {
  return client.delete(`/tasks/${id}`);
}
