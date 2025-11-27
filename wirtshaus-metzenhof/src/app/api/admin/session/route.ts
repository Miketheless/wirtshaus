import { NextResponse } from "next/server";
import { getCurrentAdmin } from "@/lib/auth";

export async function GET() {
  try {
    const admin = await getCurrentAdmin();
    if (!admin) {
      return NextResponse.json({ authenticated: false });
    }

    return NextResponse.json({
      authenticated: true,
      admin: { id: admin.id, username: admin.username },
    });
  } catch (error) {
    console.error("GET /api/admin/session", error);
    return NextResponse.json({ authenticated: false }, { status: 500 });
  }
}
