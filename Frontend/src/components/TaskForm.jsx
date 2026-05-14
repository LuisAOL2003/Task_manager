import { useState } from "react";
import { createTask } from "../api/tasks";
import { extractErrorMessage } from "../api/client";
import { useUsers } from "../hooks/useUsers";
import { PRIORITY_OPTIONS } from "../utils/constants.jsx";

const INITIAL_STATE = {
  title: "",
  description: "",
  priority: "medium",
  user_id: "",
};

/**
 * Collapsible form to create a new task.
 * Improved UX:
 * - Styled form-card header (blue, collapsible)
 * - Consistent form-control / form-label classes
 * - Disabled state with visual feedback
 * - Spinner inside submit button during loading
 * - Clean invalid-feedback messages
 */
export default function TaskForm({ onTaskCreated }) {
  const [open, setOpen] = useState(false);
  const [fields, setFields] = useState(INITIAL_STATE);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [apiError, setApiError] = useState(null);

  const { users, loading: usersLoading, error: usersError } = useUsers();

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
  }

  function validate() {
    const next = {};
    if (!fields.title.trim()) next.title = "El título es obligatorio.";
    else if (fields.title.trim().length < 3) next.title = "Mínimo 3 caracteres.";
    if (!fields.user_id) next.user_id = "Debes asignar un usuario.";
    return next;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setApiError(null);

    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        title: fields.title.trim(),
        description: fields.description.trim() || null,
        priority: fields.priority,
        user_id: Number(fields.user_id),
      };
      const { data: newTask } = await createTask(payload);
      onTaskCreated(newTask);
      setFields(INITIAL_STATE);
      setErrors({});
      setOpen(false);
    } catch (err) {
      setApiError(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  const isSubmitDisabled = submitting || !fields.title.trim() || !fields.user_id;

  return (
    <div className="form-card">
      {/* Toggle header */}
      <button
        type="button"
        className="form-card-header"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="task-form-body"
      >
        <span>
          <i className="bi bi-plus-circle me-2" aria-hidden="true" />
          Nueva tarea
        </span>
        <i
          className={`bi bi-chevron-${open ? "up" : "down"}`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="form-card-body" id="task-form-body">
          {apiError && (
            <div className="alert-danger" role="alert">
              {apiError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate>
            <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: "14px" }}>

              {/* Title */}
              <div>
                <label htmlFor="task-title" className="form-label">
                  Título <span aria-hidden="true" style={{ color: "#e05555" }}>*</span>
                </label>
                <input
                  id="task-title"
                  type="text"
                  name="title"
                  className={`form-control${errors.title ? " is-invalid" : ""}`}
                  value={fields.title}
                  onChange={handleChange}
                  placeholder="Ej: Revisar pull requests"
                  maxLength={255}
                  aria-describedby={errors.title ? "title-error" : undefined}
                />
                {errors.title && (
                  <div id="title-error" className="invalid-feedback">
                    <i className="bi bi-exclamation-circle" aria-hidden="true" style={{ fontSize: "11px" }} />
                    {errors.title}
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="task-description" className="form-label">
                  Descripción{" "}
                  <span style={{ color: "#8a8fa8", fontWeight: 400 }}>(opcional)</span>
                </label>
                <textarea
                  id="task-description"
                  name="description"
                  className="form-control"
                  value={fields.description}
                  onChange={handleChange}
                  rows={2}
                  placeholder="Detalles adicionales sobre la tarea"
                  style={{ resize: "vertical" }}
                />
              </div>

              {/* Priority + User — two columns */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                {/* Priority */}
                <div>
                  <label htmlFor="task-priority" className="form-label">
                    Prioridad
                  </label>
                  <select
                    id="task-priority"
                    name="priority"
                    className="form-select"
                    value={fields.priority}
                    onChange={handleChange}
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* User */}
                <div>
                  <label htmlFor="task-user" className="form-label">
                    Asignar a{" "}
                    <span aria-hidden="true" style={{ color: "#e05555" }}>*</span>
                  </label>
                  {usersError ? (
                    <p style={{ fontSize: "12px", color: "#b52a2a", margin: 0 }}>
                      No se pudieron cargar los usuarios.
                    </p>
                  ) : (
                    <select
                      id="task-user"
                      name="user_id"
                      className={`form-select${errors.user_id ? " is-invalid" : ""}`}
                      value={fields.user_id}
                      onChange={handleChange}
                      disabled={usersLoading}
                      aria-describedby={errors.user_id ? "user-error" : undefined}
                    >
                      <option value="">
                        {usersLoading ? "Cargando…" : "— Seleccionar —"}
                      </option>
                      {users.map((u) => (
                        <option key={u.id} value={u.id}>
                          {u.name}
                        </option>
                      ))}
                    </select>
                  )}
                  {errors.user_id && (
                    <div id="user-error" className="invalid-feedback" style={{ display: "flex" }}>
                      <i className="bi bi-exclamation-circle" aria-hidden="true" style={{ fontSize: "11px", marginRight: "4px" }} />
                      {errors.user_id}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Actions */}
            <div style={{ display: "flex", justifyContent: "flex-end", gap: "8px", marginTop: "16px" }}>
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => {
                  setOpen(false);
                  setErrors({});
                  setApiError(null);
                }}
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitDisabled}
                aria-disabled={isSubmitDisabled}
              >
                {submitting ? (
                  <>
                    <span className="btn-spinner" aria-hidden="true" />
                    Creando…
                  </>
                ) : (
                  <>
                    <i className="bi bi-check-lg" aria-hidden="true" />
                    Crear tarea
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
