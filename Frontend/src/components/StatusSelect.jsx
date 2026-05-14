import { useState } from "react";
import { STATUS_OPTIONS } from "../utils/constants.jsx";
import Spinner from "./ui/Spinner";

/**
 * Inline dropdown to change task status via PATCH.
 * Shows a spinner while request is in-flight.
 * Auto-dismisses inline error after 3s.
 */
export default function StatusSelect({ status, onStatusChange }) {
  const [busy, setBusy] = useState(false);
  const [inlineError, setInlineError] = useState(null);

  async function handleChange(e) {
    const newStatus = e.target.value;
    if (newStatus === status) return;

    setBusy(true);
    setInlineError(null);

    const errorMsg = await onStatusChange(newStatus);

    setBusy(false);

    if (errorMsg) {
      setInlineError(errorMsg);
      setTimeout(() => setInlineError(null), 3000);
    }
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
        {busy && (
          <Spinner size="sm" label="Actualizando estado" />
        )}
        <select
          className="status-select-inline"
          value={status}
          onChange={handleChange}
          disabled={busy}
          aria-label="Cambiar estado de la tarea"
        >
          {STATUS_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
      {inlineError && (
        <p className="status-error">
          <i className="bi bi-exclamation-circle" aria-hidden="true" />
          {inlineError}
        </p>
      )}
    </div>
  );
}
