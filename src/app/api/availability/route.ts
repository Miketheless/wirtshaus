import { NextRequest, NextResponse } from "next/server";
import { availabilityQuerySchema } from "@/lib/validators";
import { listAvailableTables } from "@/lib/reservations";
import { buildDateTime } from "@/lib/datetime";
import { toTableDto } from "@/lib/mappers";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const parsed = availabilityQuerySchema.parse({
      date: searchParams.get("date"),
      time: searchParams.get("time"),
      personCount: searchParams.get("personCount"),
    });

    const startTime = buildDateTime(parsed.date, parsed.time);
    const tables = await listAvailableTables(startTime, parsed.personCount);
    return NextResponse.json({ tables: tables.map(toTableDto) });
  } catch (error) {
    return NextResponse.json({ message: (error as Error).message }, { status: 400 });
  }
}
