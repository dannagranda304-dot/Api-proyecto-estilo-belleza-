import { NextResponse, connection } from "next/server";
import { pool } from "@/lib/db";
import { fallo } from "@/lib/http";

export async function GET() {
  await connection();
  try {
    const [rows] = await pool.query("SELECT 1 + 2 AS suma");
    return NextResponse.json({ ok: true, resultado: rows[0] });
  } catch (error) {
    return fallo(error);
  }
}
