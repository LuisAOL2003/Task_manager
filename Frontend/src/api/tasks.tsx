import client from "./client";

interface TaskFilters {
  status?: string;
  priority?: string;
  user_id?: number;
  page?: number;
  limit?: number;
  sort?: string;
  order?: string;
}

interface CreateTaskData {
  title: string;
  description?: string;
  status?: string;
  priority?: string;
  user_id: number;
}

interface UpdateTaskData {
  title?: string;
  description?: string;
  status?: string;
  priority?: string;
  user_id?: number;
}

/**
 * Obtener tareas con filtros opcionales.
 */
export function fetchTasks(filters: TaskFilters = {}) {
  const params = Object.fromEntries(
    Object.entries(filters).filter(
      ([, value]) => value !== "" && value !== undefined
    )
  );

  return client.get("/tasks", { params });
}

/**
 * Obtener una tarea por ID.
 */
export function fetchTask(id: number) {
  return client.get(`/tasks/${id}`);
}

/**
 * Crear una nueva tarea.
 */
export function createTask(data: CreateTaskData) {
  return client.post("/tasks", data);
}

/**
 * Actualizar parcialmente una tarea.
 */
export function patchTask(id: number, updates: UpdateTaskData) {
  return client.patch(`/tasks/${id}`, updates);
}

/**
 * Eliminar una tarea.
 */
export function deleteTask(id: number) {
  return client.delete(`/tasks/${id}`);
}