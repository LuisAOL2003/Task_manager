import { PRIORITY_OPTIONS, STATUS_OPTIONS } from "../utils/constants.jsx";

const SORT_OPTIONS = [
  { value: "created_at", label: "Fecha creación" },
  { value: "updated_at", label: "Última actualización" },
  { value: "priority", label: "Prioridad" },
  { value: "status", label: "Estado" },
  { value: "title", label: "Título" },
];

export default function FilterBar({ filters, onFilterChange, users = [], mostrarFiltroUsuario = false, sort, order, onOrdenChange }) {
  const statusTabs = [
    { value: "", label: "Todas" },
    { value: "pending", label: "Pendientes" },
    { value: "in_progress", label: "En progreso" },
    { value: "done", label: "Completadas" },
  ];

  const hayExtraFiltros = filters.priority || filters.user_id;

  function limpiarTodo() {
    onFilterChange("status", "");
    onFilterChange("priority", "");
    onFilterChange("user_id", "");
  }

  function handleSortChange(e) {
    onOrdenChange(e.target.value, order);
  }

  function toggleOrder() {
    onOrdenChange(sort, order === "asc" ? "desc" : "asc");
  }

  return (
    <div className="filter-section" style={{ marginBottom: "1.25rem" }}>
      {/* Tabs de estado */}
      <nav aria-label="Filtrar tareas por estado">
        <div className="filter-track">
          {statusTabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              onClick={() => onFilterChange("status", tab.value)}
              aria-pressed={filters.status === tab.value}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* Fila de filtros extra */}
      <div className="extra-filters" style={{ display: "flex", gap: "10px", marginTop: "10px", alignItems: "center", flexWrap: "wrap" }}>
        {/* Filtro prioridad */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <label htmlFor="filter-priority" className="filter-label">
            <i className="bi bi-flag" aria-hidden="true" style={{ fontSize: "11px" }} />
            Prioridad
          </label>
          <select
            id="filter-priority"
            className="form-select filter-select"
            value={filters.priority}
            onChange={(e) => onFilterChange("priority", e.target.value)}
            style={{ width: "auto", minWidth: "120px" }}
          >
            <option value="">Todas</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        </div>

        {/* Filtro usuario (solo admin) */}
        {mostrarFiltroUsuario && users.length > 0 && (
          <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
            <label htmlFor="filter-user" className="filter-label">
              <i className="bi bi-person" aria-hidden="true" style={{ fontSize: "11px" }} />
              Usuario
            </label>
            <select
              id="filter-user"
              className="form-select filter-select"
              value={filters.user_id}
              onChange={(e) => onFilterChange("user_id", e.target.value)}
              style={{ width: "auto", minWidth: "140px" }}
            >
              <option value="">Todos</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </select>
          </div>
        )}

        {/* Ordenamiento */}
        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
          <label htmlFor="filter-sort" className="filter-label">
            <i className="bi bi-sort-down" aria-hidden="true" style={{ fontSize: "11px" }} />
            Ordenar
          </label>
          <select
            id="filter-sort"
            className="form-select filter-select"
            value={sort}
            onChange={handleSortChange}
            style={{ width: "auto", minWidth: "155px" }}
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <button
            type="button"
            className="btn-clear-filters"
            onClick={toggleOrder}
            title={order === "asc" ? "Orden ascendente (clic para desc)" : "Orden descendente (clic para asc)"}
          >
            <i className={`bi bi-sort-${order === "asc" ? "up" : "down"}-alt`} />
            {order === "asc" ? "ASC" : "DESC"}
          </button>
        </div>

        {/* Limpiar filtros */}
        {hayExtraFiltros && (
          <button type="button" className="btn-clear-filters" onClick={limpiarTodo} aria-label="Limpiar todos los filtros">
            <i className="bi bi-x-circle" aria-hidden="true" style={{ fontSize: "11px" }} />
            Limpiar filtros
          </button>
        )}
      </div>
    </div>
  );
}
