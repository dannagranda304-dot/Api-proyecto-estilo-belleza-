// @vitest-environment jsdom
import React from "react";
import { beforeEach, afterEach, describe, it, expect, vi } from "vitest";
import {
  render,
  screen,
  fireEvent,
  cleanup,
  waitFor,
  within,
} from "@testing-library/react";
vi.mock("../../src/api.js", () => ({ api: vi.fn(), TOKEN_KEY: "eyb_token" }));
import { api } from "../../src/api.js";
import { Login, Header, Sidebar } from "../../src/components/Layout.jsx";
import { Usuarios } from "../../src/components/Usuarios.jsx";
beforeEach(() => {
  vi.resetAllMocks();
  sessionStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});
describe("Acceso y navegación", () => {
  it("Login muestra error de credenciales", async () => {
    api.mockRejectedValue(new Error("Credenciales incorrectas"));
    render(<Login onLogin={() => {}} />);
    fireEvent.change(screen.getByLabelText("Correo electrónico"), {
      target: { value: "ana@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Contraseña"), {
      target: { value: "incorrecta" },
    });
    fireEvent.submit(
      screen
        .getByRole("button", { name: /Ingresar al sistema/ })
        .closest("form"),
    );
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Credenciales incorrectas",
    );
  });
  it("Login conserva token y entrega la cuenta autenticada", async () => {
    const usuario = { id: 1, nombre: "Ana", rol: "usuario" };
    api.mockResolvedValue({ token: "TOKEN", usuario });
    const login = vi.fn();
    render(<Login onLogin={login} />);
    fireEvent.submit(
      screen
        .getByRole("button", { name: /Ingresar al sistema/ })
        .closest("form"),
    );
    await waitFor(() => expect(login).toHaveBeenCalledWith(usuario));
    expect(sessionStorage.getItem("eyb_token")).toBe("TOKEN");
  });
  it("Registro rechaza confirmación diferente antes de llamar API", async () => {
    render(<Login onLogin={() => {}} />);
    fireEvent.click(screen.getByRole("button", { name: "Registrarse" }));
    fireEvent.change(screen.getByLabelText("Contraseña", { exact: true }), {
      target: { value: "123456" },
    });
    fireEvent.change(screen.getByLabelText("Confirmar contraseña"), {
      target: { value: "654321" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: /Crear cuenta/ }).closest("form"),
    );
    expect(await screen.findByRole("alert")).toHaveProperty(
      "textContent",
      "Las contraseñas no coinciden.",
    );
    expect(api).not.toHaveBeenCalled();
  });
  it("Header ejecuta cierre de sesión", () => {
    const logout = vi.fn();
    render(<Header onLogout={logout} displayName="Ana" />);
    fireEvent.click(screen.getByRole("button", { name: /Salir/ }));
    expect(logout).toHaveBeenCalledTimes(1);
  });
  it("Sidebar navega al módulo solicitado", () => {
    const navigate = vi.fn();
    render(<Sidebar active="Inicio" onNavigate={navigate} />);
    fireEvent.click(screen.getByRole("button", { name: /Usuarios/ }));
    expect(navigate).toHaveBeenCalledWith("Usuarios");
  });
});
describe("Usuarios con API aislada", () => {
  const rows = [
    { id: 1, nombre: "Ana", email: "ana@example.com", rol: "usuario" },
    { id: 2, nombre: "Luis", email: "luis@example.com", rol: "usuario" },
  ];
  it("solo ofrece acciones sobre la cuenta propia a un usuario", async () => {
    api.mockResolvedValue({ usuarios: rows });
    render(
      <Usuarios
        currentUser={rows[0]}
        onUpdate={() => {}}
        onDeleteSelf={() => {}}
      />,
    );
    await screen.findByText("ana@example.com");
    expect(screen.getAllByRole("button", { name: "Editar" })).toHaveLength(1);
    expect(
      within(screen.getByRole("row", { name: /Luis/ })).queryByRole("button", {
        name: "Eliminar",
      }),
    ).toBeNull();
  });
  it("ofrece acciones sobre todas las cuentas a un administrador", async () => {
    api.mockResolvedValue({ usuarios: rows });
    render(
      <Usuarios
        currentUser={{ ...rows[0], rol: "admin" }}
        onUpdate={() => {}}
        onDeleteSelf={() => {}}
      />,
    );
    await screen.findByText("ana@example.com");
    expect(screen.getAllByRole("button", { name: "Editar" })).toHaveLength(2);
  });
  it("edita nombre propio y actualiza la cabecera mediante callback", async () => {
    api
      .mockResolvedValueOnce({ usuarios: rows })
      .mockResolvedValueOnce({ mensaje: "Usuario actualizado" })
      .mockResolvedValueOnce({ usuarios: rows });
    const update = vi.fn();
    render(
      <Usuarios
        currentUser={rows[0]}
        onUpdate={update}
        onDeleteSelf={() => {}}
      />,
    );
    await screen.findByText("ana@example.com");
    fireEvent.click(screen.getByRole("button", { name: "Editar" }));
    fireEvent.change(screen.getByLabelText("Nombre completo"), {
      target: { value: "Ana María" },
    });
    fireEvent.submit(
      screen.getByRole("button", { name: "Guardar nombre" }).closest("form"),
    );
    await waitFor(() =>
      expect(update).toHaveBeenCalledWith({ ...rows[0], nombre: "Ana María" }),
    );
  });
});
