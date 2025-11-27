import { NextRequest, NextResponse } from "next/server";
import { adminLoginSchema } from "@/lib/validators";
import {
  buildAdminCookie,
  buildLogoutCookie,
  matchesAdminCredentials,
} from "@/lib/auth";

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { username, password } = adminLoginSchema.parse(body);

  if (!matchesAdminCredentials(username, password)) {
    return NextResponse.json({ message: "Ungültige Zugangsdaten" }, { status: 401 });
  }

  const response = NextResponse.json({ success: true });
  response.cookies.set(buildAdminCookie());
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set(buildLogoutCookie());
  return response;
}
