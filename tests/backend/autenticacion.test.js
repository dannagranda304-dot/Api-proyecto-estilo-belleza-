import { beforeEach, describe, it, expect, vi } from "vitest";
vi.mock("../../backend/src/lib/db.js", () => ({ pool: { execute: vi.fn() } }));
import { pool } from "../../backend/src/lib/db.js";
import {
  encriptarPassword,
  compararPassword,
  generarToken,
  obtenerUsuarioDelToken,
  autenticar,
} from "../../backend/src/lib/auth.js";

beforeEach(() => {
  vi.clearAllMocks();
  process.env.JWT_SECRET =
    "clave-unitaria-aislada-de-la-configuracion-real-123456";
  process.env.JWT_EXPIRES_IN = "1h";
});
describe("bcrypt y sesión JWT", () => {
  it("genera hash y valida la contraseña original", async () => {
    const hash = await encriptarPassword("Prueba2026");
    expect(hash).not.toBe("Prueba2026");
    expect(await compararPassword("Prueba2026", hash)).toBe(true);
    expect(await compararPassword("otra", hash)).toBe(false);
  });
  it("valida un token sin incluir contraseña", () => {
    const token = generarToken({
      id: 1,
      email: "ana@example.com",
      rol: "usuario",
      password: "privada",
    });
    const data = obtenerUsuarioDelToken(
      new Request("http://local", {
        headers: { Authorization: "Bearer " + token },
      }),
    );
    expect(data.id).toBe(1);
    expect(data.password).toBeUndefined();
  });
  it("rechaza ausencia de token", () =>
    expect(obtenerUsuarioDelToken(new Request("http://local"))).toBeNull());
  it("rechaza firma alterada", () =>
    expect(
      obtenerUsuarioDelToken(
        new Request("http://local", {
          headers: { Authorization: "Bearer inventado" },
        }),
      ),
    ).toBeNull());
  it("rechaza token vencido", () => {
    process.env.JWT_EXPIRES_IN = "-1s";
    const token = generarToken({
      id: 1,
      email: "ana@example.com",
      rol: "usuario",
    });
    expect(
      obtenerUsuarioDelToken(
        new Request("http://local", {
          headers: { Authorization: "Bearer " + token },
        }),
      ),
    ).toBeNull();
  });
  it("rechaza cuenta eliminada aunque el token tenga firma válida", async () => {
    pool.execute.mockResolvedValue([[]]);
    const token = generarToken({
      id: 1,
      email: "ana@example.com",
      rol: "usuario",
    });
    expect(
      await autenticar(
        new Request("http://local", {
          headers: { Authorization: "Bearer " + token },
        }),
      ),
    ).toBeNull();
  });
  it("usa el rol actual consultado en la base de datos", async () => {
    pool.execute.mockResolvedValue([[{ id: 1, nombre: "Ana", rol: "admin" }]]);
    const token = generarToken({
      id: 1,
      email: "ana@example.com",
      rol: "usuario",
    });
    expect(
      (
        await autenticar(
          new Request("http://local", {
            headers: { Authorization: "Bearer " + token },
          }),
        )
      ).rol,
    ).toBe("admin");
  });
});
