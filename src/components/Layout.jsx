import React from "react";
import { api, TOKEN_KEY } from "../api.js";
export const sections = [
  "Inicio",
  "Clientes",
  "Empleados",
  "Servicios",
  "Citas",
  "Productos",
  "Ventas y pagos",
  "Reportes",
  "Usuarios",
];
const icons = ["⌂", "♧", "♙", "✂", "▦", "◈", "▤", "▥", "♙"];
export function Header({ onLogout, displayName = "Administración" }) {
  return (
    <header className="top">
      <div className="top-title">
        <span className="eyebrow">ESPACIO DE ADMINISTRACIÓN</span>
        <h1>
          Tu salón, en armonía <span className="top-sparkle">✦</span>
        </h1>
      </div>
      <div className="topright">
        <div className="avatar">{displayName.charAt(0).toUpperCase()}</div>
        <div className="user-meta">
          <strong>{displayName}</strong>
          <small>Cuenta del salón</small>
        </div>
        <button className="ghost logout" onClick={onLogout}>
          Salir ↗
        </button>
      </div>
    </header>
  );
}
export function Sidebar({ active, onNavigate }) {
  return (
    <aside className="sidebar">
      <div className="brand">
        <img
          src="/logo-original.png"
          alt="Logotipo original de Estilo y Belleza"
        />
        <div>
          <strong>
            Estilo <em>&</em> Belleza
          </strong>
          <small>GESTIÓN DE SALÓN</small>
        </div>
      </div>
      <div className="sidecaption">EXPLORA TU ESPACIO</div>
      <nav aria-label="Navegación principal">
        {sections.map((s, i) => (
          <button
            key={s}
            className={active === s ? "active" : ""}
            onClick={() => onNavigate(s)}
          >
            <span className="navicon">{icons[i]}</span>
            <span>{s}</span>
            {active === s && <span className="navarrow">›</span>}
          </button>
        ))}
      </nav>
      <div className="sidefoot">
        <div className="sidefoot-icon">✧</div>
        <strong>Todo en un mismo lugar</strong>
        <span>Organiza cada detalle de tu salón con cariño.</span>
        <small>Proyecto formativo · SENA</small>
      </div>
    </aside>
  );
}
export function Login({ onLogin }) {
  const [mode, setMode] = React.useState("login");
  const [user, setUser] = React.useState("");
  const [pass, setPass] = React.useState("");
  const [name, setName] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [error, setError] = React.useState("");
  const [success, setSuccess] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const switchMode = (next) => {
    setMode(next);
    setError("");
    setSuccess("");
    setPass("");
    setConfirm("");
  };

  const submit = async (event) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setBusy(true);
    try {
      if (mode === "register") {
        if (pass !== confirm) {
          setError("Las contraseñas no coinciden.");
          return;
        }
        await api("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ nombre: name, email: user, password: pass }),
        });
        setMode("login");
        setPass("");
        setConfirm("");
        setSuccess("Cuenta creada correctamente. Ya puedes iniciar sesión.");
        return;
      }
      const result = await api("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({ email: user, password: pass }),
      });
      sessionStorage.setItem(TOKEN_KEY, result.token);
      onLogin(result.usuario);
    } catch (error) {
      setError(
        error.message === "Failed to fetch"
          ? "No se pudo conectar con el servidor. Comprueba que el backend esté encendido."
          : error.message,
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="loginbg">
      <div className="login-aside">
        <div className="login-deco">✳</div>
        <img src="/logo-original.png" alt="Logotipo de Estilo y Belleza" />
        <span className="eyebrow">BIENVENIDA A TU ESPACIO</span>
        <h2>
          La belleza está
          <br />
          en los <em>detalles.</em>
        </h2>
        <p>
          Clientes, citas y servicios organizados para que tu salón brille cada
          día.
        </p>
        <div className="login-aside-foot">
          ESTILO & BELLEZA · SISTEMA DE GESTIÓN
        </div>
      </div>
      <form className="login" onSubmit={submit}>
        <div className="login-mini-brand">✦ Estilo & Belleza</div>
        <span className="eyebrow">
          {mode === "register"
            ? "REGISTRO DE USUARIOS"
            : "PANEL ADMINISTRATIVO"}
        </span>
        <h1>
          {mode === "register" ? "Crea tu cuenta" : "¡Qué gusto"}
          {mode === "register" ? null : (
            <>
              <br />
              tenerte aquí!
            </>
          )}
        </h1>
        <p>
          {mode === "register"
            ? "Completa tus datos para acceder a la gestión del salón."
            : "Ingresa tus datos para continuar con la gestión del salón."}
        </p>
        <div
          className="login-switch"
          role="group"
          aria-label="Opciones de acceso"
        >
          <button
            type="button"
            className="login-switch-button"
            aria-pressed={mode === "login"}
            disabled={busy}
            onClick={() => switchMode("login")}
          >
            Iniciar sesión
          </button>
          <button
            type="button"
            className="login-switch-button"
            aria-pressed={mode === "register"}
            disabled={busy}
            onClick={() => switchMode("register")}
          >
            Registrarse
          </button>
        </div>
        {mode === "register" && (
          <label>
            Nombre completo
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Escribe tu nombre"
              autoComplete="name"
              required
            />
          </label>
        )}
        <label>
          {"Correo electrónico"}
          <input
            value={user}
            onChange={(e) => setUser(e.target.value)}
            type="email"
            placeholder={"ejemplo@correo.com"}
            autoComplete={mode === "register" ? "email" : "username"}
            required
          />
        </label>
        <label>
          Contraseña
          <input
            value={pass}
            onChange={(e) => setPass(e.target.value)}
            type="password"
            placeholder="Escribe tu contraseña"
            autoComplete={
              mode === "register" ? "new-password" : "current-password"
            }
            required
            minLength={mode === "register" ? 6 : undefined}
          />
        </label>
        {mode === "register" && (
          <label>
            Confirmar contraseña
            <input
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              type="password"
              placeholder="Repite tu contraseña"
              autoComplete="new-password"
              required
            />
          </label>
        )}
        {error && (
          <div className="error" role="alert">
            {error}
          </div>
        )}
        {success && (
          <div className="login-success" role="status">
            {success}
          </div>
        )}
        <button className="primary full" disabled={busy}>
          {busy
            ? "Procesando..."
            : mode === "register"
              ? "Crear cuenta"
              : "Ingresar al sistema"}{" "}
          <span>→</span>
        </button>
      </form>
    </div>
  );
}
