export default function Paginacion({ paginaActual, totalPaginas, onCambiar }) {
  if (totalPaginas <= 1) return null;

  // Mostrar max 7 páginas
  const paginas = [];
  const rango = 2;
  for (let i = 1; i <= totalPaginas; i++) {
    if (
      i === 1 ||
      i === totalPaginas ||
      (i >= paginaActual - rango && i <= paginaActual + rango)
    ) {
      paginas.push(i);
    }
  }

  // Agregar elipsis donde hay saltos
  const conElipsis = [];
  for (let i = 0; i < paginas.length; i++) {
    conElipsis.push(paginas[i]);
    if (i < paginas.length - 1 && paginas[i + 1] - paginas[i] > 1) {
      conElipsis.push("...");
    }
  }

  return (
    <nav aria-label="Paginación de tareas" style={{ display: "flex", justifyContent: "center", gap: "4px", marginTop: "20px" }}>
      <button
        className="btn btn-outline-secondary btn-sm"
        disabled={paginaActual <= 1}
        onClick={() => onCambiar(paginaActual - 1)}
        aria-label="Página anterior"
      >
        <i className="bi bi-chevron-left" />
      </button>

      {conElipsis.map((p, i) =>
        p === "..." ? (
          <span key={`ellipsis-${i}`} style={{ display: "flex", alignItems: "center", padding: "0 4px", color: "#8a8fa8", fontSize: "13px" }}>
            …
          </span>
        ) : (
          <button
            key={p}
            className={`btn btn-sm ${p === paginaActual ? "btn-primary" : "btn-outline-secondary"}`}
            onClick={() => onCambiar(p)}
            aria-current={p === paginaActual ? "page" : undefined}
          >
            {p}
          </button>
        )
      )}

      <button
        className="btn btn-outline-secondary btn-sm"
        disabled={paginaActual >= totalPaginas}
        onClick={() => onCambiar(paginaActual + 1)}
        aria-label="Página siguiente"
      >
        <i className="bi bi-chevron-right" />
      </button>
    </nav>
  );
}
