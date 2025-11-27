import type { Table } from "@prisma/client";
import type { ReservationWithTable } from "./reservations";
import type { ReservationDTO, TableDTO } from "@/types/reservations";

export const toTableDto = (table: Table): TableDTO => ({
  id: table.id,
  name: table.name,
  area: table.area,
  capacity: table.capacity,
});

export const toReservationDto = (reservation: ReservationWithTable): ReservationDTO => ({
  id: reservation.id,
  tableId: reservation.tableId,
  tableName: reservation.table.name,
  tableArea: reservation.table.area,
  personCount: reservation.personCount,
  startTime: reservation.startTime.toISOString(),
  endTime: reservation.endTime.toISOString(),
  firstName: reservation.firstName,
  lastName: reservation.lastName,
  phone: reservation.phone,
  email: reservation.email,
});
