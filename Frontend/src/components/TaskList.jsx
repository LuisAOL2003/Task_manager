import TaskCard from "./TaskCard";
import SkeletonCard from "./ui/SkeletonCard";
import ErrorBanner from "./ui/ErrorBanner";

export default function TaskList({
  tasks, loading, error, onReload, onStatusChange,
  onDelete, onEdit, onView, filters, esAdmin,
}) {
  if (loading) {
    return (
      <div aria-busy="true" aria-label="Cargando tareas">
        {[1, 2, 3].map((n) => <SkeletonCard key={n} />)}
      </div>
    );
  }

  if (error) return <ErrorBanner message={error} onRetry={onReload} />;

  const isFiltrado = Object.values(filters || {}).some(Boolean);

  if (tasks.length === 0) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon"><i className="bi bi-clipboard-check" aria-hidden="true" /></div>
        <p className="empty-state-title">
          {isFiltrado ? "Sin tareas con estos filtros" : "Sin tareas aún"}
        </p>
        <p className="empty-state-sub">
          {isFiltrado ? "Prueba cambiando o limpiando los filtros activos" : "Crea tu primera tarea para empezar"}
        </p>
      </div>
    );
  }

  return (
    <section aria-label="Lista de tareas">
      {tasks.map((task) => (
        <TaskCard
          key={task.id}
          task={task}
          onStatusChange={onStatusChange}
          onDelete={onDelete}
          onEdit={onEdit}
          onView={onView}
          esAdmin={esAdmin}
        />
      ))}
    </section>
  );
}
