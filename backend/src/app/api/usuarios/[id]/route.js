import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { autenticar, noAutorizado, prohibido } from "@/lib/auth";
import { leerJson, nombreValido, respuestaError, fallo } from "@/lib/http";

function puedeGestionar(usuario, id) {
  return usuario.rol === "admin" || usuario.id === id;
}

async function contexto(request, params) {
  const usuario = await autenticar(request);
  if (!usuario) return { error: noAutorizado() };
  const { id } = await params;
  const numero = Number(id);
  if (!/^[1-9]\d*$/.test(id) || !Number.isSafeInteger(numero)) {
    return { error: respuestaError("Identificador inválido.") };
  }
  return { usuario, id: numero };
}

export async function GET(request, { params }) {
  try {
    const ctx = await contexto(request, params);
    if (ctx.error) return ctx.error;
    const [rows] = await pool.execute(
      "SELECT id, nombre, email, rol, creado_en FROM usuarios WHERE id = ?",
      [ctx.id],
    );
    if (!rows.length) return respuestaError("Usuario no encontrado", 404);
    return NextResponse.json({ ok: true, usuario: rows[0] });
  } catch (error) {
    return fallo(error);
  }
}

export async function PUT(request, { params }) {
  try {
    const ctx = await contexto(request, params);
    if (ctx.error) return ctx.error;
    if (!puedeGestionar(ctx.usuario, ctx.id)) return prohibido();
    const { nombre } = await leerJson(request);
    if (!nombreValido(nombre))
      return respuestaError("El nombre debe tener entre 3 y 100 caracteres.");
    const [result] = await pool.execute(
      "UPDATE usuarios SET nombre = ? WHERE id = ?",
      [nombre.trim(), ctx.id],
    );
    if (!result.affectedRows)
      return respuestaError("Usuario no encontrado", 404);
    return NextResponse.json({ ok: true, mensaje: "Usuario actualizado" });
  } catch (error) {
    return fallo(error);
  }
}

export async function DELETE(request, { params }) {
  try {
    const ctx = await contexto(request, params);
    if (ctx.error) return ctx.error;
    if (!puedeGestionar(ctx.usuario, ctx.id)) return prohibido();
    const [result] = await pool.execute("DELETE FROM usuarios WHERE id = ?", [
      ctx.id,
    ]);
    if (!result.affectedRows)
      return respuestaError("Usuario no encontrado", 404);
    return NextResponse.json({ ok: true, mensaje: "Usuario eliminado" });
  } catch (error) {
    return fallo(error);
  }
}
