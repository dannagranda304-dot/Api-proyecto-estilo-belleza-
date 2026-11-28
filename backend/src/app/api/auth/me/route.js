import { NextResponse } from "next/server";
import { autenticar, noAutorizado } from "@/lib/auth";
import { fallo } from "@/lib/http";

export async function GET(request) {
  try {
    const usuario = await autenticar(request);
    if (!usuario) return noAutorizado();
    return NextResponse.json({ ok: true, usuario });
  } catch (error) {
    return fallo(error);
  }
}
