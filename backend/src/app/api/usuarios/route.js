
import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import { autenticar, noAutorizado } from "@/lib/auth";
import { fallo } from "@/lib/http";

export async function GET(request) {
  try {
    const usuario = await autenticar(request);
    if (!usuario) return noAutorizado();

    const { searchParams } = new URL(request.url);

    // Mantener el listado original si no se solicita paginación.
    if (!searchParams.has("page") && !searchParams.has("limit")) {
      const [usuarios] = await pool.query(
        "SELECT id, nombre, email, rol, creado_en FROM usuarios ORDER BY id"
      );

      return NextResponse.json({
        ok: true,
        total: usuarios.length,
        usuarios
      });
    }

    // Obtener los parámetros de paginación.
    const page = Number(searchParams.get("page") ?? "1");
    const limit = Number(searchParams.get("limit") ?? "10");
    const offset = (page - 1) * limit;

    // Validar los parámetros recibidos.
    if (
      !Number.isSafeInteger(page) ||
      !Number.isSafeInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100 ||
      !Number.isSafeInteger(offset)
    ) {
      return NextResponse.json(
        {
          ok: false,
          mensaje: "Los parámetros de paginación no son válidos."
        },
        { status: 400 }
      );
    }

    // Consultar el total de usuarios.
    const [resultado] = await pool.query(
      "SELECT COUNT(*) AS total FROM usuarios"
    );

    const total = Number(resultado[0].total);

    // Consultar los usuarios de la página solicitada.
    const [usuarios] = await pool.query(
      "SELECT id, nombre, email, rol, creado_en FROM usuarios ORDER BY id LIMIT ? OFFSET ?",
      [limit, offset]
    );

    return NextResponse.json({
      ok: true,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      usuarios
    });

  } catch (error) {
    return fallo(error);
  }
}
