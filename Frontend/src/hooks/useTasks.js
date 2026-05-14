import { useState, useEffect, useCallback } from "react";
import { fetchTasks, patchTask, deleteTask } from "../api/tasks";
import { extractErrorMessage } from "../api/client";

/**
 * Hook central que gestiona el estado de las tareas con paginación y ordenamiento.
 * @param {Object} params - { status?, priority?, user_id?, page?, limit?, sort?, order? }
 */
export function useTasks(params = {}) {
  const [tasks, setTasks] = useState([]);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [totalTareas, setTotalTareas] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const paramsKey = JSON.stringify(params);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await fetchTasks(JSON.parse(paramsKey));
      setTasks(data.datos);
      setTotalPaginas(data.paginacion.paginas);
      setTotalTareas(data.paginacion.total);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const addTask = useCallback((nuevaTarea) => {
    setTasks((prev) => [nuevaTarea, ...prev]);
    setTotalTareas((prev) => prev + 1);
  }, []);

  /**
   * Actualización optimista del estado de una tarea.
   */
  const updateTaskStatus = useCallback(async (taskId, newStatus) => {
    const anterior = tasks.find((t) => t.id === taskId);
    if (!anterior) return null;

    // Actualizar optimistamente
    setTasks((prev) => prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));

    try {
      const { data: actualizada } = await patchTask(taskId, { status: newStatus });
      setTasks((prev) => prev.map((t) => (t.id === taskId ? actualizada : t)));
      return null;
    } catch (err) {
      // Revertir si falla
      setTasks((prev) => prev.map((t) => (t.id === taskId ? anterior : t)));
      return extractErrorMessage(err);
    }
  }, [tasks]);

  /**
   * Actualización completa de todos los campos de una tarea (vía PATCH).
   */
  const updateTask = useCallback(async (taskId, updates) => {
    const anterior = tasks.find((t) => t.id === taskId);
    try {
      const { data: actualizada } = await patchTask(taskId, updates);
      setTasks((prev) => prev.map((t) => (t.id === taskId ? actualizada : t)));
      return null;
    } catch (err) {
      if (anterior) {
        setTasks((prev) => prev.map((t) => (t.id === taskId ? anterior : t)));
      }
      return extractErrorMessage(err);
    }
  }, [tasks]);

  /**
   * Eliminar una tarea.
   */
  const removeTask = useCallback(async (taskId) => {
    try {
      await deleteTask(taskId);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      setTotalTareas((prev) => Math.max(0, prev - 1));
      return null;
    } catch (err) {
      return extractErrorMessage(err);
    }
  }, []);

  return {
    tasks,
    totalPaginas,
    totalTareas,
    loading,
    error,
    reload: loadTasks,
    addTask,
    updateTaskStatus,
    updateTask,
    removeTask,
  };
}
