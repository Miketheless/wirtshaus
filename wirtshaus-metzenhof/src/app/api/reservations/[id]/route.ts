import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  reservationUpdateSchema,
  deleteReservationSchema,
} from "@/lib/validation";
import { calculateEndTime, ensureSlotIsFree } from "@/lib/reservations";

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    const { id } = deleteReservationSchema.parse({ id: params.id });

    await prisma.reservation.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonError(error.issues[0]?.message ?? "Ungültige ID", 422);
    }
    if (error instanceof Error && error.message === "Nicht authentifiziert") {
      return jsonError("Nicht autorisiert", 401);
    }
    if (error instanceof Error && error.message.includes("Record to delete does not exist")) {
      return jsonError("Reservierung nicht gefunden", 404);
    }

    console.error("DELETE /api/reservations/:id failed", error);
    return jsonError("Löschen fehlgeschlagen", 500);
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await requireAdmin();
    const { id } = deleteReservationSchema.parse({ id: params.id });
    const payload = await request.json();
    const parsed = reservationUpdateSchema.parse(payload);

    const existing = await prisma.reservation.findUnique({ where: { id } });
    if (!existing) {
      return jsonError("Reservierung nicht gefunden", 404);
    }

    const tableId = parsed.tableId ?? existing.tableId;
    const table = await prisma.table.findUnique({ where: { id: tableId } });
    if (!table || !table.isActive) {
      return jsonError("Der gewählte Tisch ist nicht aktiv.", 400);
    }

    const personCount = parsed.personCount ?? existing.personCount;
    if (personCount > table.capacity) {
      return jsonError("Personenanzahl passt nicht zum Tisch.", 400);
    }

    const startTime = parsed.startTime ?? existing.startTime;
    const endTime = calculateEndTime(startTime);

    const reservation = await prisma.$transaction(async (tx) => {
      await ensureSlotIsFree(
        {
          tableId,
          startTime,
          endTime,
          reservationIdToIgnore: existing.id,
        },
        tx
      );

      return tx.reservation.update({
        where: { id: existing.id },
        data: {
          tableId,
          personCount,
          firstName: parsed.firstName ?? existing.firstName,
          lastName: parsed.lastName ?? existing.lastName,
          phone: parsed.phone ?? existing.phone,
          email: parsed.email ?? existing.email,
          startTime,
          endTime,
        },
        include: { table: true },
      });
    });

    return NextResponse.json(reservation);
  } catch (error) {
    if (error instanceof ZodError) {
      return jsonError(error.issues[0]?.message ?? "Ungültige Daten", 422);
    }
    if (error instanceof Error && error.message === "Nicht authentifiziert") {
      return jsonError("Nicht autorisiert", 401);
    }

    console.error("PATCH /api/reservations/:id failed", error);
    const message =
      error instanceof Error ? error.message : "Aktualisierung fehlgeschlagen.";
    return jsonError(message, 400);
  }
}
