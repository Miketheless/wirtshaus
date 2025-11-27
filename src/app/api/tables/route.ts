import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AdminAuthError, assertAdminRequest } from "@/lib/auth";
import { toTableDto } from "@/lib/mappers";

export async function GET(request: NextRequest) {
  try {
    assertAdminRequest(request);
    const tables = await prisma.table.findMany({ orderBy: { name: "asc" } });
    return NextResponse.json({ tables: tables.map(toTableDto) });
  } catch (error) {
    const status = error instanceof AdminAuthError ? 401 : 500;
    return NextResponse.json({ message: (error as Error).message }, { status });
  }
}
