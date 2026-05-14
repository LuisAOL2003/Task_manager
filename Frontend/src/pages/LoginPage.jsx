import { useState } from "react";
import { login, registro } from "../api/auth";
import { extractErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const { iniciarSesion } = useAuth();
  const [modo, setModo] = useState("login"); // "login" | "registro"
  const [fields, setFields] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState(null);
  const [cargando, setCargando] = useState(false);

  function handleChange(e) {
    const { name, value } = e.target;
    setFields((prev) => ({ ...prev, [name]: value }));
    if (error) setError(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError(null);
    setCargando(true);

    try {
      let res;
      if (modo === "login") {
        res = await login({ email: fields.email, password: fields.password });
      } else {
        res = await registro({ name: fields.name, email: fields.email, password: fields.password });
      }
      iniciarSesion(res.data.token, res.data.usuario);
    } catch (err) {
      setError(extractErrorMessage(err));
    } finally {
      setCargando(false);
    }
  }

  function cambiarModo(nuevoModo) {
    setModo(nuevoModo);
    setFields({ name: "", email: "", password: "" });
    setError(null);
  }

  return (
    <div className="login-page">
      <div className="login-card">
        {/* Logo / Título */}
        <div className="login-header">
          <div className="login-icon">
            <i className="bi bi-check2-square" aria-hidden="true" />
          </div>
          <h1 className="login-title">Gestor de Tareas</h1>
          <p className="login-subtitle">
            {modo === "login" ? "Inicia sesión para continuar" : "Crea tu cuenta nueva"}
          </p>
        </div>

        {/* Tabs de modo */}
        <div className="login-tabs">
          <button
            type="button"
            className={`login-tab${modo === "login" ? " active" : ""}`}
            onClick={() => cambiarModo("login")}
          >
            <i className="bi bi-box-arrow-in-right me-1" />
            Iniciar sesión
          </button>
          <button
            type="button"
            className={`login-tab${modo === "registro" ? " active" : ""}`}
            onClick={() => cambiarModo("registro")}
          >
            <i className="bi bi-person-plus me-1" />
            Crear cuenta
          </button>
        </div>

        {/* Formulario */}
        <form onSubmit={handleSubmit} noValidate className="login-form">
          {error && (
            <div className="alert-danger" role="alert">
              <i className="bi bi-exclamation-circle me-2" aria-hidden="true" />
              {error}
            </div>
          )}

          {modo === "registro" && (
            <div className="form-group">
              <label htmlFor="name" className="form-label">Nombre completo</label>
              <input
                id="name"
                type="text"
                name="name"
                className="form-control"
                value={fields.name}
                onChange={handleChange}
                placeholder="Tu nombre"
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className="form-group">
            <label htmlFor="email" className="form-label">Correo electrónico</label>
            <input
              id="email"
              type="email"
              name="email"
              className="form-control"
              value={fields.email}
              onChange={handleChange}
              placeholder="correo@ejemplo.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="form-group">
            <label htmlFor="password" className="form-label">Contraseña</label>
            <input
              id="password"
              type="password"
              name="password"
              className="form-control"
              value={fields.password}
              onChange={handleChange}
              placeholder={modo === "registro" ? "Mínimo 6 caracteres" : "Tu contraseña"}
              required
              autoComplete={modo === "login" ? "current-password" : "new-password"}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary login-btn"
            disabled={cargando}
          >
            {cargando ? (
              <>
                <span className="btn-spinner" aria-hidden="true" />
                {modo === "login" ? "Ingresando…" : "Registrando…"}
              </>
            ) : (
              <>
                <i className={`bi bi-${modo === "login" ? "box-arrow-in-right" : "person-check"} me-1`} />
                {modo === "login" ? "Iniciar sesión" : "Crear cuenta"}
              </>
            )}
          </button>
        </form>

        {modo === "login" && (
          <p className="login-hint">
            ¿No tienes cuenta?{" "}
            <button type="button" className="link-btn" onClick={() => cambiarModo("registro")}>
              Regístrate aquí
            </button>
          </p>
        )}
        {modo === "registro" && (
          <p className="login-hint">
            ¿Ya tienes cuenta?{" "}
            <button type="button" className="link-btn" onClick={() => cambiarModo("login")}>
              Inicia sesión
            </button>
          </p>
        )}
      </div>
    </div>
  );
}
