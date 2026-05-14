import { useState, useCallback, useEffect } from "react";
import { fetchUsers, updateUser } from "../api/users";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function UsersListPage({ onBack }) {
  const { usuario: usuarioActual } = useAuth();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [paginacion, setPaginacion] = useState({ page: 1, limit: 20, sort: "created_at", order: "desc" });
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [total, setTotal] = useState(0);
  const [filtroActivo, setFiltroActivo] = useState(""); // "", "true", "false"
  const [actualizando, setActualizando] = useState(null); // id del usuario que se está actualizando

  const cargarUsuarios = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...paginacion };
      if (filtroActivo !== "") params.activo = filtroActivo;
      const { data } = await fetchUsers(params);
      setUsuarios(data.datos);
      setTotalPaginas(data.paginacion.paginas);
      setTotal(data.paginacion.total);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [paginacion, filtroActivo]);

  useEffect(() => {
    cargarUsuarios();
  }, [cargarUsuarios]);

  const addToast = useCallback((message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.map((t) => (t.id === id ? { ...t, exiting: true } : t)));
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 220);
    }, 3000);
  }, []);

  async function handleToggleActivo(usuario) {
    if (usuario.id === usuarioActual?.id) return;
    setActualizando(usuario.id);
    // Actualización optimista
    setUsuarios((prev) =>
      prev.map((u) => (u.id === usuario.id ? { ...u, activo: !u.activo } : u))
    );
    try {
      const { data: actualizado } = await updateUser(usuario.id, { activo: !usuario.activo });
      setUsuarios((prev) => prev.map((u) => (u.id === usuario.id ? actualizado : u)));
      addToast(`Usuario ${actualizado.activo ? "activado" : "desactivado"} correctamente`, "success");
    } catch (err) {
      // Revertir en caso de error
      setUsuarios((prev) =>
        prev.map((u) => (u.id === usuario.id ? { ...u, activo: usuario.activo } : u))
      );
      addToast(extractErrorMessage(err), "error");
    } finally {
      setActualizando(null);
    }
  }

  async function handleCambiarRol(usuario, nuevoRolId) {
    if (usuario.id === usuarioActual?.id) return;
    setActualizando(usuario.id);
    try {
      const { data: actualizado } = await updateUser(usuario.id, { rol_id: nuevoRolId });
      setUsuarios((prev) => prev.map((u) => (u.id === usuario.id ? actualizado : u)));
      addToast("Rol actualizado correctamente", "success");
    } catch (err) {
      addToast(extractErrorMessage(err), "error");
    } finally {
      setActualizando(null);
    }
  }

  function handlePageChange(nuevaPagina) {
    setPaginacion((prev) => ({ ...prev, page: nuevaPagina }));
  }

  function handleOrden(campo) {
    setPaginacion((prev) => ({
      ...prev,
      sort: campo,
      order: prev.sort === campo && prev.order === "asc" ? "desc" : "asc",
      page: 1,
    }));
  }

  const iconOrden = (campo) => {
    if (paginacion.sort !== campo) return <i className="bi bi-arrow-down-up" style={{ opacity: 0.4 }} />;
    return paginacion.order === "asc"
      ? <i className="bi bi-sort-up-alt" />
      : <i className="bi bi-sort-down" />;
  };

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
            <span className="page-title-icon"><i className="bi bi-people" /></span>
            Usuarios del sistema
          </h1>
          <p className="page-subtitle" style={{
    fontSize: "1rem",
    marginTop: "8px",
  }}>
            {!loading && !error && `${total} usuario${total !== 1 ? "s" : ""} registrado${total !== 1 ? "s" : ""}`}
          </p>
        </div>
        <button type="button" className="btn btn-outline-secondary" onClick={onBack}>
          <i className="bi bi-arrow-left me-1" />
          Volver
        </button>
      </header>

      {/* Filtros */}
      <div style={{ display: "flex", gap: "8px", marginBottom: "16px", flexWrap: "wrap", alignItems: "center" }}>
        <span className="filter-label">Estado:</span>
        {[
          { value: "", label: "Todos" },
          { value: "true", label: "Activos" },
          { value: "false", label: "Inactivos" },
        ].map((opt) => (
          <button
            key={opt.value}
            type="button"
            className={`filter-tab-btn${filtroActivo === opt.value ? " active" : ""}`}
            onClick={() => { setFiltroActivo(opt.value); setPaginacion((p) => ({ ...p, page: 1 })); }}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Tabla */}
      {loading ? (
        <div className="text-center py-5">
          <div className="spinner-border text-primary" role="status">
            <span className="visually-hidden">Cargando usuarios…</span>
          </div>
          <p style={{ marginTop: "12px", color: "#8a8fa8" }}>Cargando usuarios…</p>
        </div>
      ) : error ? (
        <div className="alert-danger" role="alert">
          <i className="bi bi-exclamation-circle me-2" />
          {error}
          <button className="btn btn-sm btn-outline-secondary ms-3" onClick={cargarUsuarios}>Reintentar</button>
        </div>
      ) : usuarios.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><i className="bi bi-people" /></div>
          <p className="empty-state-title">No hay usuarios registrados</p>
        </div>
      ) : (
        <div className="users-table-wrapper">
          <table className="users-table" style={{
    width: "100%",
    fontSize: "15px",
  }}>
            <thead>
              <tr>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleOrden("name")}>
                    Nombre {iconOrden("name")}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleOrden("email")}>
                    Correo {iconOrden("email")}
                  </button>
                </th>
                <th>Rol</th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleOrden("activo")}>
                    Estado {iconOrden("activo")}
                  </button>
                </th>
                <th>
                  <button type="button" className="sort-btn" onClick={() => handleOrden("created_at")}>
                    Registrado {iconOrden("created_at")}
                  </button>
                </th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => {
                const esPropioUsuario = u.id === usuarioActual?.id;
                const enProceso = actualizando === u.id;
                return (
                  <tr key={u.id} className={!u.activo ? "user-row-inactive" : ""}>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span className="task-meta-avatar" style={{ fontSize: "11px" }}>
                          {u.name.charAt(0).toUpperCase()}
                        </span>
                        <span style={{ fontWeight: 500 }}>{u.name}</span>
                        {esPropioUsuario && (
                          <span className="badge-status badge-status-in_progress" style={{ fontSize: "9px" }}>Tú</span>
                        )}
                      </div>
                    </td>
                    <td style={{ color: "#8a8fa8", fontSize: "13px" }}>{u.email}</td>
                    <td>
                      {esPropioUsuario ? (
                        <span className={`badge-priority ${u.rol_id === 1 ? "badge-priority-high" : "badge-priority-low"}`}>
                          {u.rol?.nombre ?? (u.rol_id === 1 ? "administrador" : "usuario")}
                        </span>
                      ) : (
                        <select
                          className="form-select form-select-sm"
                          style={{ width: "auto", minWidth: "130px", fontSize: "12px" }}
                          value={u.rol_id}
                          disabled={enProceso}
                          onChange={(e) => handleCambiarRol(u, Number(e.target.value))}
                        >
                          <option value={1}>Administrador</option>
                          <option value={2}>Usuario</option>
                        </select>
                      )}
                    </td>
                    <td>
                      <span className={`badge-status ${u.activo ? "badge-status-done" : "badge-status-pending"}`}>
                        {u.activo ? "Activo" : "Inactivo"}
                      </span>
                    </td>
                    <td style={{ color: "#8a8fa8", fontSize: "12px" }}>
                      {new Date(u.created_at).toLocaleDateString("es-ES", { year: "numeric", month: "short", day: "numeric" })}
                    </td>
                    <td>
                      {!esPropioUsuario && (
                        <button
                          type="button"
                          className={`btn btn-sm ${u.activo ? "btn-outline-danger" : "btn-outline-success"}`}
                          style={{ fontSize: "11px", padding: "3px 10px" }}
                          disabled={enProceso}
                          onClick={() => handleToggleActivo(u)}
                        >
                          {enProceso ? (
                            <span className="btn-spinner" aria-hidden="true" />
                          ) : (
                            <>
                              <i className={`bi bi-${u.activo ? "person-x" : "person-check"} me-1`} />
                              {u.activo ? "Desactivar" : "Activar"}
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Paginación */}
      {!loading && !error && totalPaginas > 1 && (
        <div style={{ display: "flex", justifyContent: "center", gap: "6px", marginTop: "20px" }}>
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={paginacion.page <= 1}
            onClick={() => handlePageChange(paginacion.page - 1)}
          >
            <i className="bi bi-chevron-left" />
          </button>
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map((p) => (
            <button
              key={p}
              className={`btn btn-sm ${p === paginacion.page ? "btn-primary" : "btn-outline-secondary"}`}
              onClick={() => handlePageChange(p)}
            >
              {p}
            </button>
          ))}
          <button
            className="btn btn-outline-secondary btn-sm"
            disabled={paginacion.page >= totalPaginas}
            onClick={() => handlePageChange(paginacion.page + 1)}
          >
            <i className="bi bi-chevron-right" />
          </button>
        </div>
      )}
    </main>
  );
}
