import { useState, useCallback } from "react";
import { useTasks } from "../hooks/useTasks.tsx";
import { useUsers } from "../hooks/useUsers.tsx";
import { useAuth } from "../context/AuthContext";
import TaskForm from "../components/TaskForm";
import TaskList from "../components/TaskList";
import FilterBar from "../components/FilterBar";
import EditTaskModal from "../components/EditTaskModal";
import TaskDetailModal from "../components/TaskDetailModal";
import Paginacion from "../components/ui/Paginacion";

export default function TasksPage({ onNavigate }) {
  const { usuario, esAdmin, cerrarSesion } = useAuth();
  const [filters, setFilters] = useState({ status: "", priority: "", user_id: "" });
  const [paginacion, setPaginacion] = useState({ page: 1, limit: 10, sort: "created_at", order: "desc" });
  const [toasts, setToasts] = useState([]);
  const [editingTask, setEditingTask] = useState(null);
  const [viewingTask, setViewingTask] = useState(null);

  const activeFilters = Object.fromEntries(
    Object.entries(filters).filter(([, v]) => v !== "")
  );

  const {
    tasks,
    totalPaginas,
    totalTareas,
    loading,
    error,
    reload,
    addTask,
    updateTaskStatus,
    updateTask,
    removeTask,
  } = useTasks({ ...activeFilters, ...paginacion });

  const { users } = useUsers();

  // ── Sistema de toasts ──
  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 220);
    }, 3000);
  }, []);

  // ── Handlers ──
  async function handleTaskCreated(task) {
    addTask(task);
    addToast("Tarea creada correctamente", "success");
  }

  async function handleStatusChange(id, newStatus) {
    const err = await updateTaskStatus(id, newStatus);
    if (err) { addToast(err, "error"); return err; }
    addToast("Estado actualizado", "success");
    return null;
  }

  async function handleDelete(id) {
    const err = await removeTask(id);
    if (err) { addToast(err, "error"); return err; }
    addToast("Tarea eliminada", "success");
    return null;
  }

  async function handleEditSave(updatedTask) {
    const err = await updateTask(updatedTask.id, updatedTask);
    if (err) return err;
    addToast("Tarea actualizada correctamente", "success");
    setEditingTask(null);
    return null;
  }

  function handleFilterChange(key, value) {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setPaginacion((prev) => ({ ...prev, page: 1 }));
  }

  function handleOrdenChange(sort, order) {
    setPaginacion((prev) => ({ ...prev, sort, order, page: 1 }));
  }

  function handlePageChange(page) {
    setPaginacion((prev) => ({ ...prev, page }));
  }

  const filterCount = Object.values(filters).filter(Boolean).length;

  return (
    <main className="container py-5" style={{
    maxWidth: "1400px",
    margin: "0 auto",
    width: "100%",
  }}>

      {/* Toasts */}
      <div className="toast-container" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div key={t.id} className={`toast toast-${t.type}${t.exiting ? " toast-exit" : ""}`} role="status">
            <i className={`bi bi-${t.type === "success" ? "check-circle" : "exclamation-circle"}`} aria-hidden="true" />
            {t.message}
          </div>
        ))}
      </div>

      {/* Encabezado */}
      <header className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <h1 className="page-title" style={{
    fontSize: "2.2rem",
    fontWeight: "700",
  }}>
            <span className="page-title-icon" aria-hidden="true">
              <i className="bi bi-check2-square" />
            </span>
            Gestor de Tareas
          </h1>
          <p className="page-subtitle" style={{
    fontSize: "1rem",
    marginTop: "8px",
  }}>
            {!loading && !error && (
              <>
                {totalTareas} tarea{totalTareas !== 1 ? "s" : ""}
                {filterCount > 0 ? ` · ${filterCount} filtro${filterCount !== 1 ? "s" : ""} activo${filterCount !== 1 ? "s" : ""}` : ""}
                {usuario && (
                  <span style={{ marginLeft: "8px", opacity: 0.7 }}>
                    · {usuario.name} ({usuario.rol?.nombre ?? (usuario.rol_id === 1 ? "administrador" : "usuario")})
                  </span>
                )}
              </>
            )}
          </p>
        </div>

        {/* Botones de navegación */}
        <div style={{ display: "flex", gap: "8px", flexShrink: 0, marginTop: "4px", flexWrap: "wrap" }}>
          {esAdmin && (
            <>
              <button type="button" className="btn btn-outline-secondary" onClick={() => onNavigate("create-user")}>
                <i className="bi bi-person-plus me-1" aria-hidden="true" />
                Crear usuario
              </button>
              <button type="button" className="btn btn-outline-secondary" onClick={() => onNavigate("list-users")}>
                <i className="bi bi-people me-1" aria-hidden="true" />
                Ver usuarios
              </button>
            </>
          )}
          <button type="button" className="btn btn-outline-danger btn-sm" onClick={cerrarSesion} title="Cerrar sesión">
            <i className="bi bi-box-arrow-right me-1" aria-hidden="true" />
            Salir
          </button>
        </div>
      </header>

      {/* Formulario de creación (solo admin) */}
      {esAdmin && <TaskForm onTaskCreated={handleTaskCreated} />}

      {/* Barra de filtros */}
      <FilterBar
        filters={filters}
        onFilterChange={handleFilterChange}
        users={esAdmin ? users : []}
        mostrarFiltroUsuario={esAdmin}
        sort={paginacion.sort}
        order={paginacion.order}
        onOrdenChange={handleOrdenChange}
      />

      {/* Lista de tareas */}
      <TaskList
        tasks={tasks}
        loading={loading}
        error={error}
        onReload={reload}
        onStatusChange={handleStatusChange}
        onDelete={esAdmin ? handleDelete : null}
        onEdit={esAdmin ? (task) => setEditingTask(task) : null}
        onView={(task) => setViewingTask(task)}
        filters={filters}
        esAdmin={esAdmin}
      />

      {/* Paginación */}
      {!loading && !error && totalPaginas > 1 && (
        <Paginacion
          paginaActual={paginacion.page}
          totalPaginas={totalPaginas}
          onCambiar={handlePageChange}
        />
      )}

      {/* Modal de edición */}
      {editingTask && (
        <EditTaskModal
          task={editingTask}
          users={users}
          onSave={handleEditSave}
          onClose={() => setEditingTask(null)}
        />
      )}

      {/* Modal de visualización */}
      {viewingTask && (
        <TaskDetailModal
          task={viewingTask}
          onClose={() => setViewingTask(null)}
        />
      )}
    </main>
  );
}
