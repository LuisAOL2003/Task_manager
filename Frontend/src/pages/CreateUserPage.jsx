import { useState } from "react";
import { createUser } from "../api/users";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function CreateUserPage({ onBack }) {
  const { esAdmin } = useAuth();
  const [fields, setFields] = useState({ name: "", email: "", password: "", rol_id: 2 });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: name === "rol_id" ? Number(value) : value }));
    if (errors[name]) setErrors((prev) => ({ ...prev, [name]: null }));
    if (apiError) setApiError(null);
  }

  function validate() {
    const next = {};
    if (!fields.name.trim() || fields.name.trim().length < 2)
      next.name = "El nombre debe tener al menos 2 caracteres.";
    const emailRe = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
    if (!emailRe.test(fields.email.trim()))
      next.email = "Introduce un correo electrónico válido.";
    if (fields.password.length < 6)
      next.password = "La contraseña debe tener al menos 6 caracteres.";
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
    try {
      await createUser({
        name: fields.name.trim(),
        email: fields.email.trim().toLowerCase(),
        password: fields.password,
        rol_id: fields.rol_id,
      });
      setSuccess(true);
      setFields({ name: "", email: "", password: "", rol_id: 2 });
    } catch (err) {
      setApiError(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (!esAdmin) {
    return (
      <main className="container py-4" style={{ maxWidth: "600px" }}>
        <div className="alert-danger" role="alert">
          <i className="bi bi-shield-x me-2" />
          No tienes permisos para crear usuarios.
        </div>
        <button className="btn btn-outline-secondary mt-3" onClick={onBack}>
          <i className="bi bi-arrow-left me-1" />
          Volver
        </button>
      </main>
    );
  }

  return (
    <main className="container py-5" style={{
    maxWidth: "1400px",
    margin: "0 auto",
    width: "100%",
  }}>
      <header className="page-header">
        <div>
          <h1 className="page-title" style={{
    fontSize: "2.2rem",
    fontWeight: "700",
  }}>
            <span className="page-title-icon"><i className="bi bi-person-plus" /></span>
            Crear usuario
          </h1>
          <p className="page-subtitle" style={{
    fontSize: "1rem",
    marginTop: "8px",
  }}>Registra un nuevo usuario en el sistema.</p>
        </div>
      </header>

      {success && (
        <div className="alert-success" role="status" style={{ marginBottom: "16px" }}>
          <i className="bi bi-check-circle me-2" />
          Usuario creado correctamente.
          <button type="button" className="link-btn ms-2" onClick={() => setSuccess(false)}>
            Crear otro
          </button>
        </div>
      )}

      {apiError && (
        <div className="alert-danger" role="alert" style={{ marginBottom: "16px" }}>
          <i className="bi bi-exclamation-circle me-2" />
          {apiError}
        </div>
      )}

      <div className="task-card" style={{ marginTop: "8px" }}>
        <form onSubmit={handleSubmit} noValidate>
          <div style={{ display: "grid", gap: "16px" }}>
            {/* Nombre */}
            <div>
              <label htmlFor="name" className="form-label">
                Nombre completo <span style={{ color: "#e05555" }}>*</span>
              </label>
              <input
                id="name" type="text" name="name"
                className={`form-control${errors.name ? " is-invalid" : ""}`}
                value={fields.name} onChange={handleChange}
                placeholder="Nombre del usuario" maxLength={120}
              />
              {errors.name && <div className="invalid-feedback" style={{ display: "flex" }}>{errors.name}</div>}
            </div>

            {/* Correo */}
            <div>
              <label htmlFor="email" className="form-label">
                Correo electrónico <span style={{ color: "#e05555" }}>*</span>
              </label>
              <input
                id="email" type="email" name="email"
                className={`form-control${errors.email ? " is-invalid" : ""}`}
                value={fields.email} onChange={handleChange}
                placeholder="correo@ejemplo.com" maxLength={254}
              />
              {errors.email && <div className="invalid-feedback" style={{ display: "flex" }}>{errors.email}</div>}
            </div>

            {/* Contraseña */}
            <div>
              <label htmlFor="password" className="form-label">
                Contraseña <span style={{ color: "#e05555" }}>*</span>
              </label>
              <input
                id="password" type="password" name="password"
                className={`form-control${errors.password ? " is-invalid" : ""}`}
                value={fields.password} onChange={handleChange}
                placeholder="Mínimo 6 caracteres"
              />
              {errors.password && <div className="invalid-feedback" style={{ display: "flex" }}>{errors.password}</div>}
            </div>

            {/* Rol */}
            <div>
              <label htmlFor="rol_id" className="form-label">Rol</label>
              <select
                id="rol_id" name="rol_id"
                className="form-select"
                value={fields.rol_id} onChange={handleChange}
              >
                <option value={2}>Usuario</option>
                <option value={1}>Administrador</option>
              </select>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
            <button type="button" className="btn btn-outline-secondary" onClick={onBack}>
              <i className="bi bi-arrow-left me-1" />
              Volver
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? (
                <><span className="btn-spinner" aria-hidden="true" /> Guardando…</>
              ) : (
                <><i className="bi bi-person-check me-1" /> Crear usuario</>
              )}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
