import { NextResponse } from "next/server";
import { logoutAdmin } from "@/lib/auth";

export async function POST() {
  try {
    await logoutAdmin();
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("POST /api/admin/logout", error);
    return NextResponse.json({ error: "Logout fehlgeschlagen" }, { status: 500 });
  }
}
