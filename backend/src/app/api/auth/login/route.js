import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { compararPassword, generarToken } from "@/lib/auth";
import { leerJson, emailValido, respuestaError, fallo } from "@/lib/http";

export async function POST(request) {
  try {
    const { email, password } = await leerJson(request);
    if (
      !emailValido(email) ||
      typeof password !== "string" ||
      !password ||
      Buffer.byteLength(password, "utf8") > 72
    ) {
      return respuestaError("Correo y contraseña válidos son obligatorios.");
    }
    const [rows] = await pool.execute(
      "SELECT id, nombre, email, password, rol FROM usuarios WHERE email = ?",
      [email.trim().toLowerCase()],
    );
    const usuario = rows[0];
    if (!usuario || !(await compararPassword(password, usuario.password))) {
      return respuestaError("Credenciales incorrectas", 401);
    }
    const token = generarToken(usuario);
    return NextResponse.json({
      ok: true,
      mensaje: "Inicio de sesión exitoso",
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
      },
    });
  } catch (error) {
    return fallo(error);
  }
}
