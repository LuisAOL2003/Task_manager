import { useState } from "react";
import StatusBadge from "./ui/Badge";
import StatusSelect from "./StatusSelect";
import { PRIORITY_CONFIG } from "../utils/constants.jsx";
import { formatRelativeDate } from "../utils/formatDate";

export default function TaskCard({ task, onStatusChange, onDelete, onEdit, onView, esAdmin }) {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  const priority = PRIORITY_CONFIG[task.priority] ?? {
    label: task.priority,
    badgeClass: "badge-priority badge-priority-medium",
    icon: null,
  };

  function getInitials(name = "") {
    return name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
  }

  async function handleDelete() {
    if (!confirmDelete) { setConfirmDelete(true); return; }
    setDeleting(true);
    setDeleteError(null);
    const errorMsg = await onDelete(task.id);
    if (errorMsg) {
      setDeleteError(errorMsg);
      setDeleting(false);
      setConfirmDelete(false);
    }
  }

  const isDone = task.status === "done";

  return (
    <article className={`task-card${isDone ? " is-done" : ""}`} aria-label={`Tarea: ${task.title}`}>
      {/* Encabezado */}
      <div className="task-card-header">
        <h2 className="task-title" title={task.title}>{task.title}</h2>
        <StatusBadge status={task.status} />
      </div>

      {/* Descripción */}
      {task.description && <p className="task-description">{task.description}</p>}

      {/* Meta */}
      <div className="task-meta">
        <span className={priority.badgeClass}>
          {priority.icon}
          {priority.label}
        </span>

        {task.user && (
          <span className="task-meta-item">
            <span className="task-meta-avatar" aria-hidden="true">{getInitials(task.user.name)}</span>
            {task.user.name}
          </span>
        )}

        <span className="task-meta-item">
          <i className="bi bi-clock" aria-hidden="true" style={{ fontSize: "11px" }} />
          <time dateTime={task.created_at}>{formatRelativeDate(task.created_at)}</time>
        </span>
      </div>

      <hr className="task-divider" />

      {/* Acciones */}
      <div className="task-actions">
        <StatusSelect
          status={task.status}
          onStatusChange={(newStatus) => onStatusChange(task.id, newStatus)}
        />

        <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
          {deleteError && (
            <span className="status-error">
              <i className="bi bi-exclamation-circle" aria-hidden="true" />
              {deleteError}
            </span>
          )}

          {/* Botón ver detalle — siempre visible */}
          {!confirmDelete && (
            <button
              className="btn-view"
              onClick={() => onView(task)}
              aria-label={`Ver detalle de la tarea "${task.title}"`}
            >
              <i className="bi bi-eye" aria-hidden="true" style={{ fontSize: "12px" }} />
              Ver
            </button>
          )}

          {/* Botón editar — solo admin */}
          {esAdmin && !confirmDelete && (
            <button
              className="btn-edit"
              onClick={() => onEdit(task)}
              aria-label={`Editar tarea "${task.title}"`}
            >
              <i className="bi bi-pencil" aria-hidden="true" style={{ fontSize: "12px" }} />
              Editar
            </button>
          )}

          {/* Botón eliminar — solo admin */}
          {esAdmin && (
            confirmDelete ? (
              <div className="delete-confirm-inline">
                <i className="bi bi-trash" aria-hidden="true" style={{ fontSize: "13px", color: "#b52a2a", flexShrink: 0 }} />
                <span className="delete-confirm-text">¿Eliminar esta tarea?</span>
                <button className="btn-cancel" onClick={() => { setConfirmDelete(false); setDeleteError(null); }} disabled={deleting}>Cancelar</button>
                <button className="btn-delete-confirm" onClick={handleDelete} disabled={deleting} aria-label="Confirmar eliminación">
                  {deleting ? <span className="spinner-border-sm" aria-hidden="true" /> : "Eliminar"}
                </button>
              </div>
            ) : (
              <button
                className="btn-delete"
                onClick={handleDelete}
                aria-label={`Eliminar tarea "${task.title}"`}
              >
                <i className="bi bi-trash" aria-hidden="true" style={{ fontSize: "12px" }} />
                Eliminar
              </button>
            )
          )}
        </div>
      </div>
    </article>
  );
}
