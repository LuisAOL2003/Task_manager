import { useState, useEffect, useRef } from "react";
import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants.jsx";

/**
 * Modal to edit all fields of an existing task.
 * Pre-fills all fields with current task data.
 * Closes on Escape or backdrop click.
 */
export default function EditTaskModal({ task, users, onSave, onClose }) {
  const [fields, setFields] = useState({
    title: task.title || "",
    description: task.description || "",
    status: task.status || "pending",
    priority: task.priority || "medium",
    user_id: task.user_id || task.user?.id || "",
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState(null);

  const firstInputRef = useRef(null);

  // Focus first input and handle Escape key
  useEffect(() => {
    firstInputRef.current?.focus();
    function onKeyDown(e) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  // Prevent body scroll while modal is open
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = ""; };
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
    if (apiError) setApiError(null);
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

    setSaving(true);
    const payload = {
      id: task.id,
      title: fields.title.trim(),
      description: fields.description.trim() || null,
      status: fields.status,
      priority: fields.priority,
      user_id: Number(fields.user_id),
    };

    const err = await onSave(payload);
    if (err) {
      setApiError(err);
      setSaving(false);
    }
    // If no error, parent closes the modal
  }

  return (
    <>
      {/* Backdrop */}
      <div
        className="modal-backdrop"
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Modal dialog */}
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-modal-title"
        className="modal-dialog-custom"
      >
        {/* Modal header */}
        <div className="modal-header-custom">
          <h2 id="edit-modal-title" className="modal-title-custom">
            <i className="bi bi-pencil-square me-2" aria-hidden="true" />
            Editar tarea
          </h2>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Cerrar modal"
          >
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        {/* Modal body */}
        <div className="modal-body-custom">
          {apiError && (
            <div className="alert-danger" role="alert" style={{ marginBottom: "16px" }}>
              <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
              {apiError}
            </div>
          )}

          <form id="edit-task-form" onSubmit={handleSubmit} noValidate>
            <div style={{ display: "grid", gap: "14px" }}>

              {/* Title */}
              <div>
                <label htmlFor="edit-title" className="form-label">
                  Título <span aria-hidden="true" style={{ color: "#e05555" }}>*</span>
                </label>
                <input
                  ref={firstInputRef}
                  id="edit-title"
                  type="text"
                  name="title"
                  className={`form-control${errors.title ? " is-invalid" : ""}`}
                  value={fields.title}
                  onChange={handleChange}
                  maxLength={255}
                  aria-describedby={errors.title ? "edit-title-error" : undefined}
                />
                {errors.title && (
                  <div id="edit-title-error" className="invalid-feedback">
                    <i className="bi bi-exclamation-circle" aria-hidden="true" style={{ fontSize: "11px" }} />
                    {errors.title}
                  </div>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="edit-description" className="form-label">
                  Descripción{" "}
                  <span style={{ color: "#8a8fa8", fontWeight: 400 }}>(opcional)</span>
                </label>
                <textarea
                  id="edit-description"
                  name="description"
                  className="form-control"
                  value={fields.description}
                  onChange={handleChange}
                  rows={3}
                  style={{ resize: "vertical" }}
                />
              </div>

              {/* Status + Priority */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                <div>
                  <label htmlFor="edit-status" className="form-label">Estado</label>
                  <select
                    id="edit-status"
                    name="status"
                    className="form-select"
                    value={fields.status}
                    onChange={handleChange}
                  >
                    {STATUS_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="edit-priority" className="form-label">Prioridad</label>
                  <select
                    id="edit-priority"
                    name="priority"
                    className="form-select"
                    value={fields.priority}
                    onChange={handleChange}
                  >
                    {PRIORITY_OPTIONS.map((opt) => (
                      <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* User */}
              <div>
                <label htmlFor="edit-user" className="form-label">
                  Asignar a{" "}
                  <span aria-hidden="true" style={{ color: "#e05555" }}>*</span>
                </label>
                <select
                  id="edit-user"
                  name="user_id"
                  className={`form-select${errors.user_id ? " is-invalid" : ""}`}
                  value={fields.user_id}
                  onChange={handleChange}
                  aria-describedby={errors.user_id ? "edit-user-error" : undefined}
                >
                  <option value="">— Seleccionar —</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
                {errors.user_id && (
                  <div id="edit-user-error" className="invalid-feedback" style={{ display: "flex" }}>
                    <i className="bi bi-exclamation-circle" aria-hidden="true" style={{ fontSize: "11px", marginRight: "4px" }} />
                    {errors.user_id}
                  </div>
                )}
              </div>

            </div>
          </form>
        </div>

        {/* Modal footer */}
        <div className="modal-footer-custom">
          <button
            type="button"
            className="btn btn-outline-secondary"
            onClick={onClose}
            disabled={saving}
          >
            Cancelar
          </button>
          <button
            type="submit"
            form="edit-task-form"
            className="btn btn-primary"
            disabled={saving}
          >
            {saving ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                Guardando…
              </>
            ) : (
              <>
                <i className="bi bi-check-lg" aria-hidden="true" />
                Guardar cambios
              </>
            )}
          </button>
        </div>
      </div>
    </>
  );
}
