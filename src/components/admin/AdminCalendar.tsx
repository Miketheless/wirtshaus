"use client";

import { useMemo } from "react";
import type { ReservationDTO, TableDTO } from "@/types/reservations";
import { buildTimeSlots, getTimeSlotConfig } from "@/lib/time-slots";
import { describeTime } from "@/lib/datetime";

const { intervalMinutes, durationMinutes } = getTimeSlotConfig();
const blockSpan = Math.max(1, Math.round(durationMinutes / intervalMinutes));

const formatSlot = (date: Date) => `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;

type AdminCalendarProps = {
  tables: TableDTO[];
  reservations: ReservationDTO[];
  onSlotClick: (table: TableDTO, slot: string) => void;
  onDeleteReservation: (reservationId: string) => void;
};

export const AdminCalendar = ({ tables, reservations, onSlotClick, onDeleteReservation }: AdminCalendarProps) => {
  const timeSlots = useMemo(() => buildTimeSlots(), []);
  const slotWidthPercent = timeSlots.length > 0 ? 100 / timeSlots.length : 100;

  return (
    <div className="space-y-5">
      <div className="grid items-center rounded-2xl border border-amber-100 bg-amber-50/80 px-4 py-2 text-xs font-semibold uppercase tracking-[0.3em] text-amber-900" style={{ gridTemplateColumns: "160px 1fr" }}>
        <div>Tisch</div>
        <div className="grid" style={{ gridTemplateColumns: `repeat(${timeSlots.length}, minmax(60px, 1fr))` }}>
          {timeSlots.map((slot) => (
            <div key={slot} className="text-center text-[10px] text-stone-500">
              {slot}
            </div>
          ))}
        </div>
      </div>

      {tables.map((table) => {
        const tableReservations = reservations.filter((entry) => entry.tableId === table.id);
        return (
          <div
            key={table.id}
            className="grid overflow-hidden rounded-3xl border border-amber-100 bg-white/80 shadow-sm shadow-amber-900/5"
            style={{ gridTemplateColumns: "160px 1fr" }}
          >
            <div className="flex flex-col gap-1 border-r border-amber-100 px-4 py-4 text-sm font-semibold text-stone-800">
              <span>{table.name}</span>
              <span className="text-xs font-normal text-stone-500">{table.capacity} Pers. · {table.area}</span>
            </div>
            <div className="relative">
              <div className="grid" style={{ gridTemplateColumns: `repeat(${timeSlots.length}, minmax(60px, 1fr))` }}>
                {timeSlots.map((slot) => (
                  <button
                    key={`${table.id}-${slot}`}
                    type="button"
                    className="h-16 border-l border-amber-50/80 text-[10px] text-stone-400 transition hover:bg-amber-50"
                    onClick={() => onSlotClick(table, slot)}
                  >
                    +
                  </button>
                ))}
              </div>
              {tableReservations.map((entry) => {
                const slotIndex = Math.max(0, timeSlots.indexOf(formatSlot(new Date(entry.startTime))));
                const width = blockSpan * slotWidthPercent;
                const left = slotIndex * slotWidthPercent;
                return (
                  <div
                    key={entry.id}
                    className="absolute top-1 flex h-14 items-center justify-between gap-4 rounded-2xl bg-amber-600/95 px-4 text-sm font-medium text-white shadow-lg"
                    style={{ left: `${left}%`, width: `${width}%` }}
                  >
                    <div className="overflow-hidden text-ellipsis whitespace-nowrap">
                      <p>{entry.lastName}</p>
                      <p className="text-xs text-amber-50">
                        {entry.personCount} Pers. · {describeTime(new Date(entry.startTime))}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="rounded-full border border-white/60 px-2 py-1 text-[10px] font-semibold uppercase tracking-widest text-white/90 transition hover:bg-white/20"
                      onClick={(event) => {
                        event.stopPropagation();
                        onDeleteReservation(entry.id);
                      }}
                    >
                      Löschen
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
};
