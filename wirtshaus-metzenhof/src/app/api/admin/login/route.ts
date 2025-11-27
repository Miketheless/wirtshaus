import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { loginSchema } from "@/lib/validation";
import { createAdminSession, verifyAdminCredentials } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const payload = await request.json();
    const { username, password } = loginSchema.parse(payload);

    const admin = await verifyAdminCredentials({ username, password });
    if (!admin) {
      return NextResponse.json(
        { error: "Benutzername oder Passwort ist falsch." },
        { status: 401 }
      );
    }

    await createAdminSession(admin.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "Ungültige Eingaben" },
        { status: 422 }
      );
    }

    console.error("POST /api/admin/login", error);
    return NextResponse.json(
      { error: "Login momentan nicht möglich." },
      { status: 500 }
    );
  }
}
