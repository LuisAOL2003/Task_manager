import { useState, useEffect, useCallback } from "react";
import { fetchTasks, patchTask, deleteTask } from "../api/tasks";
import { extractErrorMessage } from "../api/client";

/**
 * Tipos
 */
interface Task {
  id: number;
  title?: string;
  description?: string;
  status: string;
  priority?: string;
  user_id?: number;
  created_at?: string;
  updated_at?: string;
}

interface UseTasksParams {
  status?: string;
  priority?: string;
  user_id?: number;
  page?: number;
  limit?: number;
  sort?: string;
  order?: string;
}

/**
 * Hook central que gestiona el estado de las tareas con paginación y ordenamiento.
 */
export function useTasks(params: UseTasksParams = {}) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [totalPaginas, setTotalPaginas] = useState<number>(1);
  const [totalTareas, setTotalTareas] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const paramsKey = JSON.stringify(params);

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const { data } = await fetchTasks(JSON.parse(paramsKey));

      setTasks(data.datos);
      setTotalPaginas(data.paginacion.paginas);
      setTotalTareas(data.paginacion.total);
    } catch (err: unknown) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [paramsKey]);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  /**
   * Agregar tarea al estado local
   */
  const addTask = useCallback((nuevaTarea: Task) => {
    setTasks((prev) => [nuevaTarea, ...prev]);
    setTotalTareas((prev) => prev + 1);
  }, []);

  /**
   * Actualización optimista del estado de una tarea
   */
  const updateTaskStatus = useCallback(
    async (taskId: number, newStatus: string) => {
      const anterior = tasks.find((t) => t.id === taskId);

      if (!anterior) return null;

      // Optimista
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId ? { ...t, status: newStatus } : t
        )
      );

      try {
        const { data: actualizada } = await patchTask(taskId, {
          status: newStatus,
        });

        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? actualizada : t))
        );

        return null;
      } catch (err: unknown) {
        // Revertir
        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? anterior : t))
        );

        return extractErrorMessage(err);
      }
    },
    [tasks]
  );

  /**
   * Actualizar tarea completa
   */
  const updateTask = useCallback(
    async (taskId: number, updates: Partial<Task>) => {
      const anterior = tasks.find((t) => t.id === taskId);

      try {
        const { data: actualizada } = await patchTask(taskId, updates);

        setTasks((prev) =>
          prev.map((t) => (t.id === taskId ? actualizada : t))
        );

        return null;
      } catch (err: unknown) {
        if (anterior) {
          setTasks((prev) =>
            prev.map((t) => (t.id === taskId ? anterior : t))
          );
        }

        return extractErrorMessage(err);
      }
    },
    [tasks]
  );

  /**
   * Eliminar tarea
   */
  const removeTask = useCallback(async (taskId: number) => {
    try {
      await deleteTask(taskId);

      setTasks((prev) => prev.filter((t) => t.id !== taskId));

      setTotalTareas((prev) => Math.max(0, prev - 1));

      return null;
    } catch (err: unknown) {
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