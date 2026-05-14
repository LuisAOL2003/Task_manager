export default function ErrorBanner({ message, onRetry }) {
  return (
    <div className="error-banner" role="alert">
      <div className="error-banner-icon">
        <i className="bi bi-wifi-off" aria-hidden="true" />
      </div>
      <div className="error-banner-body">
        <p className="error-banner-title">{message}</p>
        <p className="error-banner-sub">Comprueba tu conexión o inténtalo de nuevo</p>
      </div>
      {onRetry && (
        <button className="btn btn-sm btn-outline-secondary" onClick={onRetry} style={{ border: "0.5px solid #f5c0c0", color: "#b52a2a", whiteSpace: "nowrap" }}>
          <i className="bi bi-arrow-clockwise" aria-hidden="true" />
          Reintentar
        </button>
      )}
    </div>
  );
}
