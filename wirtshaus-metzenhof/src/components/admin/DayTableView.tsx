"use client";

import { useMemo } from "react";
import clsx from "clsx";
import { RESERVATION_DURATION_HOURS } from "@/lib/config";

export type AdminTable = {
  id: number;
  name: string;
  capacity: number;
  area: string;
};

export type AdminReservation = {
  id: number;
  tableId: number;
  firstName: string;
  lastName: string;
  phone: string;
  email: string;
  personCount: number;
  startTime: Date;
  endTime: Date;
};

type Props = {
  date: Date;
  tables: AdminTable[];
  reservations: AdminReservation[];
  openingHour: number;
  closingHour: number;
  onSlotSelect: (tableId: number, slotStart: Date) => void;
  onReservationClick: (reservation: AdminReservation) => void;
};

const columnWidth = 72;

export function DayTableView({
  date,
  tables,
  reservations,
  openingHour,
  closingHour,
  onSlotSelect,
  onReservationClick,
}: Props) {
  const blocks = useMemo(() => buildTimeBlocks(date, openingHour, closingHour), [
    date,
    openingHour,
    closingHour,
  ]);

  const templateColumns = `160px repeat(${blocks.length}, minmax(${columnWidth}px, 1fr))`;

  return (
    <div className="overflow-x-auto">
      <div className="min-w-[900px] space-y-3">
        <div
          className="grid text-xs font-semibold uppercase tracking-wide text-stone-500"
          style={{ gridTemplateColumns: templateColumns }}
        >
          <div className="sticky left-0 z-20 bg-[#fefbf6] px-3 py-2">Tisch</div>
          {blocks.map((block) => (
            <div key={block.index} className="px-2 py-2 text-center text-stone-400">
              {block.label}
            </div>
          ))}
        </div>

        {tables.map((table) => (
          <div
            key={table.id}
            className="relative rounded-xl bg-white shadow-sm ring-1 ring-stone-100"
          >
            <div
              className="grid items-stretch"
              style={{ gridTemplateColumns: templateColumns }}
            >
              <div className="sticky left-0 z-10 flex flex-col gap-1 border-r border-stone-100 bg-white/95 px-3 py-3 text-sm font-semibold text-stone-800">
                <span>{table.name}</span>
                <span className="text-xs font-normal text-stone-500">
                  {table.capacity} Pers. · {table.area}
                </span>
              </div>

              {blocks.map((block) => {
                const isBlocked = reservations.some((reservation) => {
                  if (reservation.tableId !== table.id) {
                    return false;
                  }
                  return (
                    reservation.startTime <= block.date &&
                    reservation.endTime > block.date
                  );
                });

                return (
                  <button
                    key={`${table.id}-${block.index}`}
                    type="button"
                    disabled={isBlocked}
                    className={clsx(
                      "border-b border-r border-stone-100 px-2 py-6 text-xs text-stone-400",
                      isBlocked
                        ? "cursor-not-allowed bg-red-50/60 text-red-300"
                        : "hover:bg-amber-50 hover:text-amber-600"
                    )}
                    onClick={() => !isBlocked && onSlotSelect(table.id, block.date)}
                  >
                    frei
                  </button>
                );
              })}

              {reservations
                .filter((reservation) => reservation.tableId === table.id)
                .map((reservation) => (
                  <button
                    key={reservation.id}
                    type="button"
                    className="z-10 m-1 rounded-xl border border-amber-700/30 bg-amber-600/90 px-3 py-2 text-left text-xs font-semibold text-white shadow-lg"
                    style={buildReservationStyle(reservation, openingHour)}
                    onClick={() => onReservationClick(reservation)}
                  >
                    <p className="text-sm font-semibold">
                      {reservation.lastName}, {reservation.firstName.charAt(0)}.
                    </p>
                    <p className="text-xs opacity-90">
                      {reservation.personCount} Pers. · {formatTime(reservation.startTime)} – {formatTime(reservation.endTime)}
                    </p>
                  </button>
                ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

function buildTimeBlocks(date: Date, openingHour: number, closingHour: number) {
  const blocks: Array<{ index: number; label: string; date: Date }> = [];
  const totalBlocks = (closingHour - openingHour) * 2;
  for (let index = 0; index < totalBlocks; index += 1) {
    const hour = openingHour + Math.floor(index / 2);
    const minutes = index % 2 === 0 ? 0 : 30;
    const blockDate = new Date(date);
    blockDate.setHours(hour, minutes, 0, 0);
    blocks.push({
      index,
      label: `${hour.toString().padStart(2, "0")}:${minutes === 0 ? "00" : "30"}`,
      date: blockDate,
    });
  }
  return blocks;
}

function buildReservationStyle(
  reservation: AdminReservation,
  openingHour: number
) {
  const startHours =
    reservation.startTime.getHours() + reservation.startTime.getMinutes() / 60;
  const offset = Math.max(0, (startHours - openingHour) * 2);
  const startColumn = Math.floor(offset) + 2; // +2 to account for first column
  const span = RESERVATION_DURATION_HOURS * 2;

  return {
    gridColumn: `${startColumn} / span ${span}`,
    gridRow: "1",
  };
}

function formatTime(date: Date) {
  return `${date.getHours().toString().padStart(2, "0")}:${date
    .getMinutes()
    .toString()
    .padStart(2, "0")}`;
}
