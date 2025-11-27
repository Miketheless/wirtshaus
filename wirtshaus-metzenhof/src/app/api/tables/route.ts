import { NextResponse } from "next/server";
import { getTables } from "@/lib/reservations";

export async function GET() {
  try {
    const tables = await getTables();
    return NextResponse.json(tables);
  } catch (error) {
    console.error("GET /api/tables", error);
    return NextResponse.json(
      { error: "Tische konnten nicht geladen werden." },
      { status: 500 }
    );
  }
}
