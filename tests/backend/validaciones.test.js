import { describe, it, expect } from "vitest";
import {
  nombreValido,
  emailValido,
  passwordValida,
  leerJson,
  fallo,
} from "../../backend/src/lib/http.js";

describe("Validaciones del backend", () => {
  it("acepta un nombre válido", () => expect(nombreValido("Danna")).toBe(true));
  it.each([" ", "ab", "x".repeat(101), 25])(
    "rechaza nombre inválido %s",
    (value) => expect(nombreValido(value)).toBe(false),
  );
  it("acepta correo con espacios exteriores", () =>
    expect(emailValido(" ana@example.com ")).toBe(true));
  it.each(["correo", "@example.com", 12])(
    "rechaza correo inválido %s",
    (value) => expect(emailValido(value)).toBe(false),
  );
  it("acepta contraseña mínima de seis caracteres", () =>
    expect(passwordValida("123456")).toBe(true));
  it("rechaza contraseña corta", () =>
    expect(passwordValida("12345")).toBe(false));
  it("rechaza más de 72 bytes UTF8", () =>
    expect(passwordValida("é".repeat(40))).toBe(false));
  it("lee un objeto JSON", async () =>
    expect(
      await leerJson(
        new Request("http://local", {
          method: "POST",
          body: '{"nombre":"Ana"}',
        }),
      ),
    ).toEqual({ nombre: "Ana" }));
  it("rechaza un arreglo JSON", async () =>
    await expect(
      leerJson(new Request("http://local", { method: "POST", body: "[]" })),
    ).rejects.toThrow(SyntaxError));
  it("convierte un correo duplicado en 409", () =>
    expect(fallo({ code: "ER_DUP_ENTRY" }).status).toBe(409));
});
