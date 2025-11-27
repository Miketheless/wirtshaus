import { z } from "zod";

const numericId = z.union([z.number(), z.string()]).transform((value) => {
  const num = typeof value === "string" ? Number(value) : value;
  if (!Number.isInteger(num) || num <= 0) {
    throw new Error("Ungültige ID");
  }
  return num;
});

const isoDate = z
  .string()
  .min(1)
  .transform((value) => {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      throw new Error("Ungültiges Datum");
    }
    return date;
  });

export const reservationCreateSchema = z.object({
  tableId: numericId,
  startTime: isoDate,
  personCount: z.coerce.number().int().positive(),
  firstName: z.string().trim().min(2),
  lastName: z.string().trim().min(2),
  phone: z.string().trim().min(5),
  email: z.string().trim().email(),
});

export const reservationUpdateSchema = reservationCreateSchema.partial().extend({
  tableId: reservationCreateSchema.shape.tableId.optional(),
  startTime: reservationCreateSchema.shape.startTime.optional(),
});

export const reservationQuerySchema = z.object({
  date: z
    .string()
    .regex(/\d{4}-\d{2}-\d{2}/, "Datum muss im Format YYYY-MM-DD vorliegen"),
});

export const loginSchema = z.object({
  username: z.string().min(3),
  password: z.string().min(4),
});

export const deleteReservationSchema = z.object({
  id: numericId,
});
