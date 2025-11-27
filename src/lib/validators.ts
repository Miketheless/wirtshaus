import { z } from "zod";

export const reservationPayloadSchema = z.object({
  tableId: z.string().min(1, "Tisch auswählen"),
  startTime: z.string().datetime(),
  firstName: z.string().min(2, "Vorname erforderlich"),
  lastName: z.string().min(2, "Nachname erforderlich"),
  phone: z.string().min(4, "Telefonnummer erforderlich"),
  email: z.string().email("Ungültige E-Mail"),
  personCount: z.number().int().positive().max(20),
});

export const availabilityQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  personCount: z.coerce.number().int().positive(),
});

export const adminLoginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1),
});

export const dayQuerySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});

export type ReservationPayload = z.infer<typeof reservationPayloadSchema>;
export type AvailabilityQuery = z.infer<typeof availabilityQuerySchema>;
