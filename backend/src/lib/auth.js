import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";
import { pool } from "./db.js";

function secret() {
  const value = process.env.JWT_SECRET;
  if (!value || value.length < 32) {
    throw new Error("Configura JWT_SECRET con al menos 32 caracteres.");
  }
  return value;
}

export function encriptarPassword(password) {
  return bcrypt.hash(password, 10);
}

export function compararPassword(password, hash) {
  return bcrypt.compare(password, hash);
}

export function generarToken(usuario) {
  return jwt.sign(
    { id: usuario.id, email: usuario.email, rol: usuario.rol },
    secret(),
    { expiresIn: process.env.JWT_EXPIRES_IN ?? "1h", algorithm: "HS256" },
  );
}

export function obtenerUsuarioDelToken(request) {
  const header = request.headers.get("authorization") ?? "";
  const match = /^Bearer ([^\s]+)$/i.exec(header);
  if (!match) return null;
  try {
    const data = jwt.verify(match[1], secret(), { algorithms: ["HS256"] });
    if (!Number.isSafeInteger(data.id) || data.id < 1) return null;
    return data;
  } catch {
    return null;
  }
}

export function noAutorizado(mensaje = "Token no enviado o inválido") {
  return NextResponse.json({ ok: false, mensaje }, { status: 401 });
}

export function prohibido(mensaje = "No tienes permisos para esta acción") {
  return NextResponse.json({ ok: false, mensaje }, { status: 403 });
}

// Verificamos también que la cuenta exista y usamos su rol actual en MySQL.
export async function autenticar(request) {
  const token = obtenerUsuarioDelToken(request);
  if (!token) return null;
  const [rows] = await pool.execute(
    "SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?",
    [token.id],
  );
  return rows[0] ?? null;
}
