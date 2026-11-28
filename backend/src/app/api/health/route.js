import { NextResponse, connection } from "next/server";
import { leerJson, fallo } from "@/lib/http";

export async function GET() {
  await connection();
  return NextResponse.json({
    ok: true,
    mensaje: "API de Estilo y Belleza funcionando",
    fecha: new Date().toISOString(),
  });
}

export async function POST(request) {
  try {
    return NextResponse.json(
      { recibido: await leerJson(request) },
      { status: 201 },
    );
  } catch (error) {
    return fallo(error);
  }
}
