import { beforeEach, describe, it, expect, vi } from "vitest";
vi.mock("../../backend/src/lib/db.js", () => ({
  pool: { execute: vi.fn(), query: vi.fn() },
}));
vi.mock("../../backend/src/lib/auth.js", async (original) => ({
  ...(await original()),
  autenticar: vi.fn(),
  encriptarPassword: vi.fn(),
  compararPassword: vi.fn(),
  generarToken: vi.fn(),
}));
vi.mock("next/server", async (original) => ({
  ...(await original()),
  connection: vi.fn(),
}));
import { pool } from "../../backend/src/lib/db.js";
import {
  autenticar,
  encriptarPassword,
  compararPassword,
  generarToken,
} from "../../backend/src/lib/auth.js";
import { POST as register } from "../../backend/src/app/api/auth/register/route.js";
import { POST as login } from "../../backend/src/app/api/auth/login/route.js";
import { GET as me } from "../../backend/src/app/api/auth/me/route.js";
import { GET as list } from "../../backend/src/app/api/usuarios/route.js";
import {
  GET as detail,
  PUT,
  DELETE,
} from "../../backend/src/app/api/usuarios/[id]/route.js";
import {
  GET as health,
  POST as echo,
} from "../../backend/src/app/api/health/route.js";
import { GET as dbTest } from "../../backend/src/app/api/db-test/route.js";
const request = (body, method = "POST") =>
  new Request("http://local", {
    method,
    body: JSON.stringify(body),
    headers: { "Content-Type": "application/json" },
  });
const context = (id) => ({ params: Promise.resolve({ id: String(id) }) });
beforeEach(() => {
  vi.resetAllMocks();
  autenticar.mockResolvedValue({
    id: 1,
    nombre: "Ana",
    email: "ana@example.com",
    rol: "usuario",
  });
});
describe("Registro y login", () => {
  it("registra correo normalizado con hash y rol usuario", async () => {
    pool.execute
      .mockResolvedValueOnce([[]])
      .mockResolvedValueOnce([{ insertId: 5 }]);
    encriptarPassword.mockResolvedValue("HASH");
    const response = await register(
      request({
        nombre: " Ana ",
        email: "ANA@example.com",
        password: "123456",
      }),
    );
    expect(response.status).toBe(201);
    expect(pool.execute.mock.calls[1][1]).toEqual([
      "Ana",
      "ana@example.com",
      "HASH",
    ]);
    expect((await response.json()).usuario.rol).toBe("usuario");
  });
  it("rechaza correo repetido", async () => {
    pool.execute.mockResolvedValue([[{ id: 1 }]]);
    expect(
      (
        await register(
          request({
            nombre: "Ana",
            email: "ana@example.com",
            password: "123456",
          }),
        )
      ).status,
    ).toBe(409);
  });
  it("rechaza registro incompleto antes de consultar la base", async () => {
    expect((await register(request({}))).status).toBe(400);
    expect(pool.execute).not.toHaveBeenCalled();
  });
  it("rechaza login incorrecto", async () => {
    pool.execute.mockResolvedValue([[{ id: 1, password: "HASH" }]]);
    compararPassword.mockResolvedValue(false);
    expect(
      (
        await login(
          request({ email: "ana@example.com", password: "incorrecta" }),
        )
      ).status,
    ).toBe(401);
  });
  it("devuelve token y excluye hash en login correcto", async () => {
    pool.execute.mockResolvedValue([
      [
        {
          id: 1,
          nombre: "Ana",
          email: "ana@example.com",
          password: "HASH",
          rol: "usuario",
        },
      ],
    ]);
    compararPassword.mockResolvedValue(true);
    generarToken.mockReturnValue("TOKEN");
    const response = await login(
      request({ email: "ana@example.com", password: "123456" }),
    );
    const body = await response.json();
    expect(response.status).toBe(200);
    expect(body.token).toBe("TOKEN");
    expect(body.usuario.password).toBeUndefined();
  });
});
describe("Usuarios y permisos", () => {
  it("rechaza consulta de sesión sin autenticación", async () => {
    autenticar.mockResolvedValue(null);
    expect((await me(new Request("http://local"))).status).toBe(401);
  });
  it("devuelve datos de la sesión válida", async () =>
    expect(
      (await (await me(new Request("http://local"))).json()).usuario.id,
    ).toBe(1));
  it("lista cuentas con campos públicos", async () => {
    pool.query.mockResolvedValue([[{ id: 1, nombre: "Ana" }]]);
    expect((await (await list(new Request("http://local"))).json()).total).toBe(
      1,
    );
  });
  it("devuelve 404 al consultar una cuenta ausente", async () => {
    pool.execute.mockResolvedValue([[]]);
    expect(
      (await detail(new Request("http://local"), context(99))).status,
    ).toBe(404);
  });
  it("permite actualizar nombre propio", async () => {
    pool.execute.mockResolvedValue([{ affectedRows: 1 }]);
    expect(
      (await PUT(request({ nombre: "Ana María" }, "PUT"), context(1))).status,
    ).toBe(200);
  });
  it("impide actualizar otra cuenta", async () => {
    expect(
      (await PUT(request({ nombre: "Ana María" }, "PUT"), context(2))).status,
    ).toBe(403);
    expect(pool.execute).not.toHaveBeenCalled();
  });
  it("impide eliminar otra cuenta", async () =>
    expect((await DELETE(new Request("http://local"), context(2))).status).toBe(
      403,
    ));
  it("permite que administrador elimine otra cuenta", async () => {
    autenticar.mockResolvedValue({ id: 1, rol: "admin" });
    pool.execute.mockResolvedValue([{ affectedRows: 1 }]);
    expect((await DELETE(new Request("http://local"), context(2))).status).toBe(
      200,
    );
  });
  it("devuelve 404 al eliminar una cuenta ausente como admin", async () => {
    autenticar.mockResolvedValue({ id: 1, rol: "admin" });
    pool.execute.mockResolvedValue([{ affectedRows: 0 }]);
    expect(
      (await DELETE(new Request("http://local"), context(99))).status,
    ).toBe(404);
  });
});
describe("Diagnóstico", () => {
  it("health devuelve estado y fecha", async () => {
    const body = await (await health()).json();
    expect(body.ok).toBe(true);
    expect(Number.isNaN(Date.parse(body.fecha))).toBe(false);
  });
  it("POST health devuelve el cuerpo recibido", async () => {
    const response = await echo(request({ curso: "ADSO" }));
    expect(response.status).toBe(201);
    expect((await response.json()).recibido.curso).toBe("ADSO");
  });
  it("db-test devuelve el resultado de la consulta", async () => {
    pool.query.mockResolvedValue([[{ suma: 3 }]]);
    expect((await (await dbTest()).json()).resultado.suma).toBe(3);
  });
});
