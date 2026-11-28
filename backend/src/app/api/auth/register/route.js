import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { encriptarPassword } from "@/lib/auth";
import {
  leerJson,
  nombreValido,
  emailValido,
  passwordValida,
  respuestaError,
  fallo,
} from "@/lib/http";

export async function POST(request) {
  try {
    const { nombre, email, password } = await leerJson(request);
    if (!nombreValido(nombre))
      return respuestaError("El nombre debe tener entre 3 y 100 caracteres.");
    if (!emailValido(email))
      return respuestaError(
        "Escribe un correo electrónico válido de hasta 150 caracteres.",
      );
    if (!passwordValida(password))
      return respuestaError(
        "La contraseña debe tener al menos 6 caracteres y un máximo de 72 bytes.",
      );
    const correo = email.trim().toLowerCase();
    const [existing] = await pool.execute(
      "SELECT id FROM usuarios WHERE email = ?",
      [correo],
    );
    if (existing.length)
      return respuestaError("El correo ya está registrado.", 409);
    const hash = await encriptarPassword(password);
    // El índice UNIQUE resuelve también registros simultáneos del mismo correo.
    const [result] = await pool.execute(
      "INSERT INTO usuarios (nombre, email, password) VALUES (?, ?, ?)",
      [nombre.trim(), correo, hash],
    );
    return NextResponse.json(
      {
        ok: true,
        mensaje: "Usuario registrado correctamente",
        usuario: {
          id: result.insertId,
          nombre: nombre.trim(),
          email: correo,
          rol: "usuario",
        },
      },
      { status: 201 },
    );
  } catch (error) {
    return fallo(error);
  }
}
