import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { autenticar, noAutorizado } from "@/lib/auth";
import { fallo } from "@/lib/http";

export async function GET(request) {
  try {
    const usuario = await autenticar(request);
    if (!usuario) return noAutorizado();
    const [usuarios] = await pool.query(
      "SELECT id, nombre, email, rol, creado_en FROM usuarios ORDER BY id",
    );
    return NextResponse.json({ ok: true, total: usuarios.length, usuarios });
  } catch (error) {
    return fallo(error);
  }
}
