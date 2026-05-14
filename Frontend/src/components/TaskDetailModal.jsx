import { useState, useEffect } from "react";
import { fetchTask } from "../api/tasks";
import { extractErrorMessage } from "../api/client";
import { PRIORITY_CONFIG, STATUS_CONFIG } from "../utils/constants.jsx";
import { formatRelativeDate } from "../utils/formatDate";

export default function TaskDetailModal({ task, onClose }) {
  const [detalle, setDetalle] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    fetchTask(task.id)
      .then(({ data }) => { if (!cancelado) setDetalle(data); })
      .catch((err) => { if (!cancelado) setError(extractErrorMessage(err)); })
      .finally(() => { if (!cancelado) setCargando(false); });
    return () => { cancelado = true; };
  }, [task.id]);

  useEffect(() => {
    function onKeyDown(e) { if (e.key === "Escape") onClose(); }
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  const prioridadCfg = detalle ? (PRIORITY_CONFIG[detalle.priority] ?? {}) : {};
  const estadoCfg = detalle ? (STATUS_CONFIG[detalle.status] ?? {}) : {};

  function getInitials(name = "") {
    return name.split(" ").slice(0, 2).map((n) => n[0]).join("").toUpperCase();
  }

  return (
    <>
      <div className="modal-backdrop" onClick={onClose} aria-hidden="true" />
      <div role="dialog" aria-modal="true" aria-labelledby="detail-modal-title" className="modal-dialog-custom">
        {/* Encabezado */}
        <div className="modal-header-custom">
          <h2 id="detail-modal-title" className="modal-title-custom">
            <i className="bi bi-eye me-2" aria-hidden="true" />
            Detalle de la tarea
          </h2>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Cerrar modal">
            <i className="bi bi-x-lg" aria-hidden="true" />
          </button>
        </div>

        {/* Cuerpo */}
        <div className="modal-body-custom">
          {cargando ? (
            <div style={{ textAlign: "center", padding: "40px 0" }}>
              <div className="spinner-border text-primary" role="status">
                <span className="visually-hidden">Cargando…</span>
              </div>
              <p style={{ marginTop: "12px", color: "#8a8fa8" }}>Cargando detalles…</p>
            </div>
          ) : error ? (
            <div className="alert-danger" role="alert">
              <i className="bi bi-exclamation-circle me-2" />
              {error}
            </div>
          ) : detalle ? (
            <div style={{ display: "grid", gap: "20px" }}>
              {/* Título y estado */}
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, color: "#1a1e2e" }}>
                  {detalle.title}
                </h3>
                <div style={{ display: "flex", gap: "8px", marginTop: "8px", flexWrap: "wrap" }}>
                  <span className={estadoCfg.badgeClass}>{estadoCfg.label}</span>
                  <span className={prioridadCfg.badgeClass}>
                    {prioridadCfg.icon}
                    {prioridadCfg.label}
                  </span>
                </div>
              </div>

              {/* Descripción */}
              {detalle.description && (
                <div>
                  <p className="detail-label">Descripción</p>
                  <p style={{ margin: 0, color: "#4b4f6b", lineHeight: "1.6", fontSize: "14px" }}>
                    {detalle.description}
                  </p>
                </div>
              )}

              {/* Separador */}
              <hr style={{ margin: 0, borderColor: "var(--border)" }} />

              {/* Información del usuario asignado */}
              {detalle.user && (
                <div>
                  <p className="detail-label">Usuario asignado</p>
                  <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                    <span
                      className="task-meta-avatar"
                      style={{ width: "40px", height: "40px", fontSize: "15px", borderRadius: "10px" }}
                    >
                      {getInitials(detalle.user.name)}
                    </span>
                    <div>
                      <p style={{ margin: 0, fontWeight: 600, color: "#1a1e2e" }}>{detalle.user.name}</p>
                      <p style={{ margin: 0, fontSize: "13px", color: "#8a8fa8" }}>{detalle.user.email}</p>
                      {detalle.user.rol && (
                        <span className={`badge-priority ${detalle.user.rol.id === 1 ? "badge-priority-high" : "badge-priority-low"}`} style={{ marginTop: "4px", display: "inline-block" }}>
                          {detalle.user.rol.nombre}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Fechas */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                <div>
                  <p className="detail-label">Creada</p>
                  <p style={{ margin: 0, fontSize: "13px", color: "#4b4f6b" }}>
                    <i className="bi bi-calendar3 me-1" />
                    {new Date(detalle.created_at).toLocaleString("es-ES", {
                      year: "numeric", month: "long", day: "numeric",
                      hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>
                <div>
                  <p className="detail-label">Última actualización</p>
                  <p style={{ margin: 0, fontSize: "13px", color: "#4b4f6b" }}>
                    <i className="bi bi-clock-history me-1" />
                    {formatRelativeDate(detalle.updated_at)}
                  </p>
                </div>
              </div>

              {/* ID de la tarea */}
              <div>
                <p className="detail-label">ID de la tarea</p>
                <code style={{ fontSize: "12px", background: "#f0f2f8", padding: "2px 6px", borderRadius: "4px" }}>
                  #{detalle.id}
                </code>
              </div>
            </div>
          ) : null}
        </div>

        {/* Pie del modal */}
        <div className="modal-footer-custom">
          <button type="button" className="btn btn-outline-secondary" onClick={onClose}>
            <i className="bi bi-x me-1" />
            Cerrar
          </button>
        </div>
      </div>
    </>
  );
}
