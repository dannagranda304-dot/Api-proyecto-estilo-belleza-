import { NextResponse } from "next/server";

export function respuestaError(mensaje, status = 400) {
  return NextResponse.json({ ok: false, mensaje }, { status });
}

export async function leerJson(request) {
  try {
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      throw new Error("Objeto JSON requerido");
    }
    return body;
  } catch {
    throw new SyntaxError("Envía un objeto JSON válido.");
  }
}

export function nombreValido(value) {
  return (
    typeof value === "string" &&
    value.trim().length >= 3 &&
    value.trim().length <= 100
  );
}

export function emailValido(value) {
  return (
    typeof value === "string" &&
    value.trim().length <= 150 &&
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())
  );
}

export function passwordValida(value) {
  // bcrypt admite como máximo 72 bytes de contraseña.
  return (
    typeof value === "string" &&
    value.length >= 6 &&
    Buffer.byteLength(value, "utf8") <= 72
  );
}

export function fallo(error) {
  if (error instanceof SyntaxError)
    return respuestaError("Envía un objeto JSON válido.");
  if (error.code === "ER_DUP_ENTRY")
    return respuestaError("El correo ya está registrado.", 409);
  console.error("Error de la API:", error.code ?? error.message);
  return respuestaError(
    "No se pudo completar la operación. Revisa la configuración y conexión del servidor.",
    500,
  );
}
