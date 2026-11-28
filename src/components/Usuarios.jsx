import React, { useEffect, useState } from "react";
import { api } from "../api.js";

export function Usuarios({ currentUser, onUpdate, onDeleteSelf }) {
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null);
  const [nombre, setNombre] = useState("");

  const load = async () => {
    const result = await api("/api/usuarios");
    setRows(result.usuarios);
  };
  useEffect(() => {
    load().catch((error) => setError(error.message));
  }, []);

  const save = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api(`/api/usuarios/${editing}`, {
        method: "PUT",
        body: JSON.stringify({ nombre }),
      });
      if (editing === currentUser.id)
        onUpdate({ ...currentUser, nombre: nombre.trim() });
      setEditing(null);
      await load();
      setMessage(result.mensaje);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  };

  const remove = async (row) => {
    if (
      !window.confirm(
        `¿Eliminar la cuenta de ${row.nombre}? Esta acción es permanente.`,
      )
    )
      return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const result = await api(`/api/usuarios/${row.id}`, { method: "DELETE" });
      if (row.id === currentUser.id) {
        onDeleteSelf();
        return;
      }
      await load();
      setMessage(result.mensaje);
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section>
      <div className="page-head">
        <div>
          <span className="eyebrow">CUENTAS DEL SISTEMA</span>
          <h2>Usuarios</h2>
          <p>
            Puedes modificar tu nombre y eliminar tu cuenta. Los administradores
            pueden gestionar todas las cuentas.
          </p>
        </div>
      </div>
      {error && (
        <div role="alert" className="error">
          {error}
        </div>
      )}
      {message && (
        <div role="status" className="login-success">
          {message}
        </div>
      )}
      {editing !== null && (
        <form onSubmit={save} className="user-edit">
          <label>
            Nombre completo
            <input
              value={nombre}
              onChange={(event) => setNombre(event.target.value)}
              required
              minLength={3}
              maxLength={100}
            />
          </label>
          <button className="primary" disabled={busy}>
            Guardar nombre
          </button>
          <button
            type="button"
            className="ghost"
            disabled={busy}
            onClick={() => setEditing(null)}
          >
            Cancelar
          </button>
        </form>
      )}
      <div className="user-table">
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const allowed =
                currentUser.rol === "admin" || row.id === currentUser.id;
              return (
                <tr key={row.id}>
                  <td>{row.nombre}</td>
                  <td>{row.email}</td>
                  <td>{row.rol}</td>
                  <td>
                    {allowed && (
                      <>
                        <button
                          className="ghost"
                          disabled={busy}
                          onClick={() => {
                            setEditing(row.id);
                            setNombre(row.nombre);
                          }}
                        >
                          Editar
                        </button>
                        <button
                          className="ghost"
                          disabled={busy}
                          onClick={() => remove(row)}
                        >
                          Eliminar
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}
